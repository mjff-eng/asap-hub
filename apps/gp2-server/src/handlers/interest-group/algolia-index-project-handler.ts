import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { gp2 as gp2Model, ListResponse } from '@asap-hub/model';
import {
  loopOverCustomCollection,
  LoopOverCustomCollectionFetchOptions,
} from '@asap-hub/server-common';
import { EventBridgeEvent } from 'aws-lambda';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import InterestGroupController from '../../controllers/interest-group.controller';
import { InterestGroupContentfulDataProvider } from '../../data-providers/interest-group.data-provider';
import {
  getContentfulGraphQLClientFactory,
  getContentfulRestClientFactory,
} from '../../dependencies/clients.dependency';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { ProjectPayload } from '../event-bus';
import { createInterestGroupProcessingFunction } from './processing-function';

export const indexInterestGroupProjectHandler = (
  interestGroupController: InterestGroupController,
  algoliaClient: AlgoliaClient<'gp2'>,
): ((
  event: EventBridgeEvent<gp2Model.ProjectEvent, ProjectPayload>,
) => Promise<void>) => {
  const processingFunction = createInterestGroupProcessingFunction(
    algoliaClient,
    logger,
  );

  return async (event) => {
    logger.debug(`Event ${event['detail-type']}`);

    const fetchFunction = ({
      skip,
      take,
    }: LoopOverCustomCollectionFetchOptions): Promise<
      ListResponse<gp2Model.InterestGroupResponse>
    > =>
      interestGroupController.fetch({
        skip,
        take,
        filter: { projectId: event.detail.resourceId },
      });

    await loopOverCustomCollection(fetchFunction, processingFunction, 8);
  };
};

const interestGroupDataProvider = new InterestGroupContentfulDataProvider(
  getContentfulGraphQLClientFactory(),
  getContentfulRestClientFactory,
);

export const handler = sentryWrapper(
  indexInterestGroupProjectHandler(
    new InterestGroupController(interestGroupDataProvider),
    algoliaSearchClientFactory({
      algoliaApiKey,
      algoliaAppId,
      algoliaIndex,
    }),
  ),
);
