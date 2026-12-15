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

type MemberIds = {
  cnsQuest: string[];
  scientificAdvisoryBoard: string[];
};

const fetchIndexedMemberIds = async (
  algoliaClient: AlgoliaClient<'crn'>,
): Promise<MemberIds> => {
  const { hits } = await algoliaClient.search(['user'], '', {
    filters: 'isCnsQuestMember:true OR isScientificAdvisoryBoardMember:true',
    hitsPerPage: 1000,
  });
  return {
    cnsQuest: hits
      .filter(({ isCnsQuestMember }) => isCnsQuestMember)
      .map(({ id }) => id),
    scientificAdvisoryBoard: hits
      .filter(
        ({ isScientificAdvisoryBoardMember }) =>
          isScientificAdvisoryBoardMember,
      )
      .map(({ id }) => id),
  };
};

const getChangedIds = (current: string[], indexed: string[]): string[] => [
  ...current.filter((id) => !indexed.includes(id)),
  ...indexed.filter((id) => !current.includes(id)),
];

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

    const [{ cnsQuestMembers, scientificAdvisoryBoard }, indexedMemberIds] =
      await Promise.all([
        discoverController.fetch(),
        fetchIndexedMemberIds(algoliaClient),
      ]);
    // Each group is compared on its own, so a user moved from one group to
    // the other is reindexed too.
    const userIds = [
      ...new Set([
        ...getChangedIds(
          cnsQuestMembers.map(({ id }) => id),
          indexedMemberIds.cnsQuest,
        ),
        ...getChangedIds(
          scientificAdvisoryBoard.map(({ id }) => id),
          indexedMemberIds.scientificAdvisoryBoard,
        ),
      ]),
    ];
    logger.debug(
      `Reindexing users [${userIds}] for CNS Quest and Scientific Advisory Board membership`,
    );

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
