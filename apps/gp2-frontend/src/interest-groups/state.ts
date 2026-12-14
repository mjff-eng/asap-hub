import {
  createQueryKeys,
  GetListOptions,
  nullOnUndefined,
  withEmptyListFallback,
} from '@asap-hub/frontend-utils';
import { gp2 } from '@asap-hub/model';
import { useSuspenseQuery } from '@tanstack/react-query';

import { useAuthorization } from '../auth/useAuthorization';
import { useAlgolia } from '../hooks/algolia';
import { getInterestGroup, getInterestGroups } from './api';

export const interestGroupQueryKeys =
  createQueryKeys<GetListOptions>('interest-groups');

export const useInterestGroups = (
  options: GetListOptions,
): gp2.ListInterestGroupResponse => {
  const { client } = useAlgolia();
  return useSuspenseQuery({
    queryKey: interestGroupQueryKeys.list(options),
    queryFn: (): Promise<gp2.ListInterestGroupResponse> =>
      withEmptyListFallback<gp2.ListInterestGroupResponse>(
        async () => {
          const data = await getInterestGroups(client, options);
          return {
            total: data.nbHits ?? 0,
            items: data.hits,
            algoliaQueryId: data.queryID,
            algoliaIndexName: data.index,
          };
        },
        { total: 0, items: [] },
      ),
  }).data;
};

export const useInterestGroupById = (
  id: string,
): gp2.InterestGroupResponse | undefined => {
  const getAuthorization = useAuthorization();
  const { data } = useSuspenseQuery({
    queryKey: interestGroupQueryKeys.detail(id),
    queryFn: () =>
      nullOnUndefined(async () =>
        getInterestGroup(id, await getAuthorization()),
      ),
  });
  return data ?? undefined;
};
