import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import { gp2 as gp2Model } from '@asap-hub/model';
import { EventBridgeHandler, Logger } from '@asap-hub/server-common';
import { isBoom } from '@hapi/boom';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import InterestGroupController from '../../controllers/interest-group.controller';
import { InterestGroupContentfulDataProvider } from '../../data-providers/interest-group.data-provider';
import {
  getContentfulGraphQLClientFactory,
  getContentfulRestClientFactory,
} from '../../dependencies/clients.dependency';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { getTagsNames } from '../../utils/tag-names';
import { InterestGroupPayload } from '../event-bus';

export const indexInterestGroupHandler =
  (
    interestGroupController: InterestGroupController,
    algoliaClient: AlgoliaClient<'gp2'>,
    log: Logger,
  ): EventBridgeHandler<gp2Model.InterestGroupEvent, InterestGroupPayload> =>
  async (event) => {
    log.debug(`Event ${event['detail-type']}`);

    const reindexInterestGroup = async (id: string) => {
      try {
        const interestGroup = await interestGroupController.fetchById(id);
        log.debug(`Fetched interest group ${interestGroup.id}`);

        const data = {
          ...interestGroup,
          _tags: getTagsNames(interestGroup.tags),
        };

        await algoliaClient.save({
          data,
          type: 'interest-group',
        });

        log.debug(`Saved interest group ${interestGroup.id}`);

        return interestGroup;
      } catch (e) {
        log.error(e, `Error while reindexing interest group ${id}`);
        if (
          (isBoom(e) && e.output.statusCode === 404) ||
          e instanceof NotFoundError
        ) {
          log.error(`Interest group ${id} not found`);
          await algoliaClient.remove(id);
        }
        throw e;
      }
    };

    try {
      await reindexInterestGroup(event.detail.resourceId);
    } catch (e) {
      log.error(
        e,
        `Error while reindexing interest group ${event.detail.resourceId}`,
      );
      if (
        (isBoom(e) && e.output.statusCode === 404) ||
        e instanceof NotFoundError
      ) {
        return;
      }
      throw e;
    }
  };

const contentfulGraphQLClient = getContentfulGraphQLClientFactory();
const interestGroupDataProvider = new InterestGroupContentfulDataProvider(
  contentfulGraphQLClient,
  getContentfulRestClientFactory,
);

export const handler = sentryWrapper(
  indexInterestGroupHandler(
    new InterestGroupController(interestGroupDataProvider),
    algoliaSearchClientFactory({
      algoliaApiKey,
      algoliaAppId,
      algoliaIndex,
    }),
    logger,
  ),
);
