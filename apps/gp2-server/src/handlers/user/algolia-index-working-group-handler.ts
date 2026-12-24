import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import { gp2 as gp2Model } from '@asap-hub/model';
import { createProcessingFunction } from '@asap-hub/server-common';
import { isBoom } from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import UserController from '../../controllers/user.controller';
import WorkingGroupController from '../../controllers/working-group.controller';
import { AssetContentfulDataProvider } from '../../data-providers/asset.data-provider';
import { UserContentfulDataProvider } from '../../data-providers/user.data-provider';
import { WorkingGroupContentfulDataProvider } from '../../data-providers/working-group.data-provider';
import {
  getContentfulGraphQLClientFactory,
  getContentfulRestClientFactory,
} from '../../dependencies/clients.dependency';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { WorkingGroupPayload } from '../event-bus';

const isNotFoundError = (error: unknown) =>
  (isBoom(error) && error.output.statusCode === 404) ||
  error instanceof NotFoundError;

export const indexUserWorkingGroupHandler = (
  workingGroupController: WorkingGroupController,
  userController: UserController,
  algoliaClient: AlgoliaClient<'gp2'>,
): ((
  event: EventBridgeEvent<gp2Model.WorkingGroupEvent, WorkingGroupPayload>,
) => Promise<void>) => {
  const processingFunction = createProcessingFunction(
    algoliaClient,
    'user',
    logger,
  );
  const fetchCurrentMemberIds = async (workingGroupId: string) => {
    try {
      const { members } =
        await workingGroupController.fetchById(workingGroupId);
      return members.map(({ userId }) => userId);
    } catch (error) {
      if (isNotFoundError(error)) {
        // Contentful stops returning a working group once it is unpublished or archived, but its previous members still need to be reindexed.
        logger.info(
          `Working group ${workingGroupId} not found, reindexing its previous members`,
        );
        return [];
      }
      throw error;
    }
  };

  return async (event) => {
    logger.debug(`Event ${event['detail-type']}`);

    const workingGroupId = event.detail.resourceId;
    const currentUserIds = await fetchCurrentMemberIds(workingGroupId);

    const searchUsers = async (page = 0) => {
      const users = await algoliaClient.search(['user'], workingGroupId, {
        page,
        hitsPerPage: 10,
      });
      return {
        userIds: users.hits.map(({ id }) => id),
        nbPages: users.nbPages ?? 0,
      };
    };
    const { userIds: previousUserIds, nbPages } = await searchUsers();
    for (let page = 1; page < nbPages; page += 1) {
      const { userIds } = await searchUsers(page);
      previousUserIds.push(...userIds);
    }
    const mergedUserIds = [...new Set([...currentUserIds, ...previousUserIds])];

    const take = 10;
    for (let i = 0; i < mergedUserIds.length; i += take) {
      const userIds = mergedUserIds.slice(i, i + take);
      const users = await userController.fetch({
        take,
        filter: { userIds },
      });
      await processingFunction(users);
    }
  };
};

const contentfulGraphQLClient = getContentfulGraphQLClientFactory();
const workingGroupDataProvider = new WorkingGroupContentfulDataProvider(
  contentfulGraphQLClient,
  getContentfulRestClientFactory,
);
const userDataProvider = new UserContentfulDataProvider(
  contentfulGraphQLClient,
  getContentfulRestClientFactory,
);
const assetDataProvider = new AssetContentfulDataProvider(
  getContentfulRestClientFactory,
);

export const handler = sentryWrapper(
  indexUserWorkingGroupHandler(
    new WorkingGroupController(workingGroupDataProvider),
    new UserController(userDataProvider, assetDataProvider),
    algoliaSearchClientFactory({
      algoliaApiKey,
      algoliaAppId,
      algoliaIndex,
    }),
  ),
);
