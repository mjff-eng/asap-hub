import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import {
  LabMembershipEvent,
  UserEvent,
  TeamMembershipEvent,
  UserListItemSource,
} from '@asap-hub/model';
import { EventBridgeHandler, UserPayload } from '@asap-hub/server-common';
import { isBoom } from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import TeamController from '../../controllers/team.controller';
import UserController from '../../controllers/user.controller';
import { getTeamDataProvider } from '../../dependencies/team.dependencies';
import {
  getAssetDataProvider,
  getUserDataProvider,
  getResearchTagsDataProvider,
} from '../../dependencies/users.dependencies';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { reindexUser } from './reindex-user';

type TeamMembershipPayload = {
  resourceId: string;
  fields: {
    team: {
      'en-US': {
        sys: { id: string };
      };
    };
  };
};

type LabMembershipPayload = {
  resourceId: string;
};

type IndexUserEvent = UserEvent | TeamMembershipEvent | LabMembershipEvent;
type IndexUserPayload =
  | UserPayload
  | TeamMembershipPayload
  | LabMembershipPayload;

const isTeamMembershipEvent = (type: string): type is TeamMembershipEvent =>
  type.startsWith('TeamMembership');

const isLabMembershipEvent = (type: string): type is LabMembershipEvent =>
  type.startsWith('LabMembership');

const isNotFoundError = (e: unknown): e is Error =>
  (isBoom(e) && e.output.statusCode === 404) || e instanceof NotFoundError;

async function fetchUserFromTeamMembership(
  userController: UserController,
  membershipId: string,
): Promise<UserListItemSource> {
  const userList = await userController.fetch({
    filter: { teamMembershipId: membershipId },
    take: 1,
    skip: 0,
  });

  const first = userList.items[0];
  if (!first) {
    throw new NotFoundError(
      undefined,
      `user with teamMembershipId ${membershipId} not found`,
    );
  }

  logger.debug(
    { membershipId, userId: first.id, detailType: 'TeamMembership' },
    'Successfully resolved user from TeamMembership',
  );

  return userController.fetchByIdForAlgoliaList(first.id);
}

async function fetchUserFromLabMembership(
  userController: UserController,
  membershipId: string,
): Promise<UserListItemSource> {
  const [userId] =
    await userController.fetchUserIdsByLabMembershipId(membershipId);
  if (!userId) {
    throw new NotFoundError(
      undefined,
      `user with labMembershipId ${membershipId} not found`,
    );
  }

  logger.debug(
    { membershipId, userId, detailType: 'LabMembership' },
    'Successfully resolved user from LabMembership',
  );

  return userController.fetchByIdForAlgoliaList(userId);
}

async function fetchUserFromEvent(
  userController: UserController,
  detailType: string,
  payload: IndexUserPayload,
): Promise<UserListItemSource> {
  logger.info({ payload, detailType }, 'Fetching user from event payload');
  if (isTeamMembershipEvent(detailType)) {
    return fetchUserFromTeamMembership(userController, payload.resourceId);
  }
  if (isLabMembershipEvent(detailType)) {
    return fetchUserFromLabMembership(userController, payload.resourceId);
  }
  const user = await userController.fetchByIdForAlgoliaList(payload.resourceId);
  return user;
}

async function handleNotFoundError(
  algolia: AlgoliaClient<'crn'>,
  detailType: string,
  resourceId: string,
  originalError: Error,
): Promise<void> {
  if (isTeamMembershipEvent(detailType) || isLabMembershipEvent(detailType)) {
    logger.warn(
      {
        detailType,
        resourceId,
        originalError: originalError.message,
      },
      'Membership event received but no associated user found',
    );
    return;
  }
  await algolia.remove(resourceId);
  logger.info(
    { userId: resourceId, detailType },
    'User removed (not found on fetchByIdForAlgoliaList)',
  );
}

/* istanbul ignore next */
export const indexUserHandler =
  (
    userController: UserController,
    algoliaClient: AlgoliaClient<'crn'>,
    teamController: TeamController,
  ): EventBridgeHandler<IndexUserEvent, IndexUserPayload> =>
  async (event) => {
    const detailType = event['detail-type'];
    logger.debug({ detailType }, 'Received event');

    try {
      const user = await fetchUserFromEvent(
        userController,
        detailType,
        event.detail,
      );
      await reindexUser(algoliaClient, teamController, user);
    } catch (error) {
      if (isNotFoundError(error)) {
        await handleNotFoundError(
          algoliaClient,
          detailType,
          (event.detail as { resourceId: string }).resourceId,
          error,
        );
        return;
      }
      logger.error(error, 'Error saving user to Algolia');
      throw error;
    }
  };

export const handler = sentryWrapper(
  indexUserHandler(
    new UserController(
      getUserDataProvider(),
      getAssetDataProvider(),
      getResearchTagsDataProvider(),
    ),
    algoliaSearchClientFactory({ algoliaApiKey, algoliaAppId, algoliaIndex }),
    new TeamController(getTeamDataProvider()),
  ),
);

export type UserIndexEventBridgeEvent = EventBridgeEvent<
  IndexUserEvent,
  IndexUserPayload
>;
