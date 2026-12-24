import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import { gp2 as gp2Model } from '@asap-hub/model';
import { createProcessingFunction } from '@asap-hub/server-common';
import { isBoom } from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import ProjectController from '../../controllers/project.controller';
import UserController from '../../controllers/user.controller';
import { AssetContentfulDataProvider } from '../../data-providers/asset.data-provider';
import { ProjectContentfulDataProvider } from '../../data-providers/project.data-provider';
import { UserContentfulDataProvider } from '../../data-providers/user.data-provider';
import {
  getContentfulGraphQLClientFactory,
  getContentfulRestClientFactory,
} from '../../dependencies/clients.dependency';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { ProjectPayload } from '../event-bus';

const isNotFoundError = (error: unknown) =>
  (isBoom(error) && error.output.statusCode === 404) ||
  error instanceof NotFoundError;

export const indexUserProjectHandler = (
  projectController: ProjectController,
  userController: UserController,
  algoliaClient: AlgoliaClient<'gp2'>,
): ((
  event: EventBridgeEvent<gp2Model.ProjectEvent, ProjectPayload>,
) => Promise<void>) => {
  const processingFunction = createProcessingFunction(
    algoliaClient,
    'user',
    logger,
  );
  const fetchCurrentMemberIds = async (projectId: string) => {
    try {
      const { members } = await projectController.fetchById(projectId);
      return members.map(({ userId }) => userId);
    } catch (error) {
      if (isNotFoundError(error)) {
        // Contentful stops returning a project once it is unpublished or archived, but its previous members still need to be reindexed.
        logger.info(
          `Project ${projectId} not found, reindexing its previous members`,
        );
        return [];
      }
      throw error;
    }
  };

  return async (event) => {
    logger.debug(`Event ${event['detail-type']}`);

    const projectId = event.detail.resourceId;
    const currentUserIds = await fetchCurrentMemberIds(projectId);

    const searchUsers = async (page = 0) => {
      const users = await algoliaClient.search(['user'], projectId, {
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
const projectDataProvider = new ProjectContentfulDataProvider(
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
  indexUserProjectHandler(
    new ProjectController(projectDataProvider),
    new UserController(userDataProvider, assetDataProvider),
    algoliaSearchClientFactory({
      algoliaApiKey,
      algoliaAppId,
      algoliaIndex,
    }),
  ),
);
