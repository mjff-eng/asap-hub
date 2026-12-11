import {
  createQueryKeys,
  GetListOptions,
  nullOnUndefined,
} from '@asap-hub/frontend-utils';
import { gp2 } from '@asap-hub/model';
import { useSuspenseQuery } from '@tanstack/react-query';

import { useAuthorization } from '../auth/useAuthorization';
import { getInterestGroup } from './api';

export const interestGroupQueryKeys =
  createQueryKeys<GetListOptions>('interest-groups');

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
