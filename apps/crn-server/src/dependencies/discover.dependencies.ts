import { getGraphQLClient as getContentfulGraphQLClient } from '@asap-hub/contentful';
import {
  contentfulAccessToken,
  contentfulEnvId,
  contentfulSpaceId,
} from '../config';
import { DiscoverContentfulDataProvider } from '../data-providers/contentful/discover.data-provider';
import { DiscoverDataProvider } from '../data-providers/types';

export const getDiscoverDataProvider = (): DiscoverDataProvider =>
  new DiscoverContentfulDataProvider(
    getContentfulGraphQLClient({
      space: contentfulSpaceId,
      accessToken: contentfulAccessToken,
      environment: contentfulEnvId,
    }),
  );
