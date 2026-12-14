import { AlgoliaClient, gp2 as gp2Algolia } from '@asap-hub/algolia';
import { gp2 as gp2Model } from '@asap-hub/model';
import { createProcessingFunction, Logger } from '@asap-hub/server-common';
import { getTagsNames } from '../../utils/tag-names';

type InterestGroupPayload = Extract<
  gp2Algolia.Payload,
  { type: 'interest-group' }
>;

const addInterestGroupTags = (
  interestGroup: gp2Model.InterestGroupResponse,
) => ({
  ...interestGroup,
  _tags: getTagsNames(interestGroup.tags),
});

// `saveMany` replaces the whole record, so the tags are added here as well
// as in the main index handler, or a reindex would clear them.
export const createInterestGroupProcessingFunction = (
  algoliaClient: AlgoliaClient<'gp2'>,
  logger: Logger,
) =>
  createProcessingFunction<InterestGroupPayload, 'interest-group'>(
    algoliaClient,
    'interest-group',
    logger,
    undefined,
    addInterestGroupTags,
  );
