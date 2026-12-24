import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { gp2 as gp2Model } from '@asap-hub/model';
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
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { WorkingGroupPayload } from '../event-bus';
import { indexGroupMembersHandler } from './algolia-index-group-members';

export const indexUserWorkingGroupHandler = (
  workingGroupController: WorkingGroupController,
  userController: UserController,
  algoliaClient: AlgoliaClient<'gp2'>,
) =>
  indexGroupMembersHandler<gp2Model.WorkingGroupEvent, WorkingGroupPayload>(
    'Working group',
    (id) => workingGroupController.fetchById(id),
    userController,
    algoliaClient,
  );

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
