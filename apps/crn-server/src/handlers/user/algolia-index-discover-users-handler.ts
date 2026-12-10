import {
  AlgoliaClient,
  algoliaSearchClientFactory,
  Payload,
} from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import { DiscoverEvent, toUserListItem } from '@asap-hub/model';
import {
  cleanArray,
  createProcessingFunction,
  EventBridgeHandler,
  userFilter,
} from '@asap-hub/server-common';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import DiscoverController from '../../controllers/discover.controller';
import UserController from '../../controllers/user.controller';
import { getDiscoverDataProvider } from '../../dependencies/discover.dependencies';
import {
  getAssetDataProvider,
  getResearchTagsDataProvider,
  getUserDataProvider,
} from '../../dependencies/users.dependencies';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';

type DiscoverUsersPayload = {
  resourceId: string;
};

const ignoreNotFound = <T>(promise: Promise<T>): Promise<T | null> =>
  promise.catch((error) => {
    if (error instanceof NotFoundError) {
      return null;
    }
    throw error;
  });

const fetchIndexedMemberIds = async (
  algoliaClient: AlgoliaClient<'crn'>,
): Promise<string[]> => {
  const { hits } = await algoliaClient.search(['user'], '', {
    filters: 'isCnsQuestMember:true',
    hitsPerPage: 1000,
  });
  return hits.map(({ id }) => id);
};

export const indexDiscoverUsersHandler = (
  discoverController: DiscoverController,
  userController: UserController,
  algoliaClient: AlgoliaClient<'crn'>,
): EventBridgeHandler<DiscoverEvent, DiscoverUsersPayload> => {
  const saveUsers = createProcessingFunction<Payload, 'user'>(
    algoliaClient,
    'user',
    logger,
    userFilter,
  );

  return async (event) => {
    logger.debug(`Event ${event['detail-type']}`);

    const [{ cnsQuestMembers }, indexedMemberIds] = await Promise.all([
      discoverController.fetch(),
      fetchIndexedMemberIds(algoliaClient),
    ]);
    const memberIds = cnsQuestMembers.map(({ id }) => id);
    const userIds = [
      ...memberIds.filter((id) => !indexedMemberIds.includes(id)),
      ...indexedMemberIds.filter((id) => !memberIds.includes(id)),
    ];
    logger.debug(`Reindexing users [${userIds}] for CNS Quest membership`);

    if (userIds.length === 0) {
      return;
    }

    const users = await Promise.all(
      userIds.map((id) =>
        ignoreNotFound(userController.fetchByIdForAlgoliaList(id)),
      ),
    );
    const items = cleanArray(users).map(toUserListItem);
    await saveUsers({ total: items.length, items });
  };
};

/* istanbul ignore next */
export const handler = sentryWrapper(
  indexDiscoverUsersHandler(
    new DiscoverController(getDiscoverDataProvider()),
    new UserController(
      getUserDataProvider(),
      getAssetDataProvider(),
      getResearchTagsDataProvider(),
    ),
    algoliaSearchClientFactory({ algoliaApiKey, algoliaAppId, algoliaIndex }),
  ),
);
