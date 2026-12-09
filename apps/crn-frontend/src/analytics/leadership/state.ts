import {
  normalizeListOptions,
  nullOnUndefined,
  withEmptyListFallback,
} from '@asap-hub/frontend-utils';
import {
  AnalyticsTeamLeadershipResponse,
  ListAnalyticsTeamLeadershipResponse,
  SortLeadershipAndMembership,
} from '@asap-hub/model';
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  AnalyticsSearchOptions,
  getAnalyticsLeadership,
  AnalyticsSearchOptionsWithSort,
  getTeamLeadershipMetrics,
  TeamLeadershipMetrics,
} from './api';
import { TeamMetricsOptions } from '../utils/team-metrics';
import { OpensearchIndex } from '../utils/opensearch/types';
import { useAnalyticsOpensearch } from '../../hooks';

type Options = AnalyticsSearchOptions & {
  sort: SortLeadershipAndMembership;
};

type StateOptionKeyData = Pick<
  Options,
  'currentPage' | 'pageSize' | 'sort' | 'tags' | 'metric'
>;

export const leadershipQueryKeys = {
  all: ['analytics-leadership'] as const,
  lists: () => [...leadershipQueryKeys.all, 'list'] as const,
  // Cache identity deliberately excludes timeRange.
  list: (options: StateOptionKeyData) =>
    [...leadershipQueryKeys.lists(), normalizeListOptions(options)] as const,
};

export const useAnalyticsLeadership = (
  options: Options,
): ListAnalyticsTeamLeadershipResponse => {
  const opensearchIndex: OpensearchIndex =
    options.metric === 'interest-group' ? 'ig-leadership' : 'wg-leadership';
  const opensearchClient =
    useAnalyticsOpensearch<AnalyticsTeamLeadershipResponse>(
      opensearchIndex,
    ).client;

  const { currentPage, pageSize, sort, tags, metric } = options;
  return useSuspenseQuery({
    queryKey: leadershipQueryKeys.list({
      currentPage,
      pageSize,
      sort,
      tags,
      metric,
    }),
    queryFn: () =>
      withEmptyListFallback(
        () =>
          nullOnUndefined(() =>
            getAnalyticsLeadership(
              opensearchClient,
              options as AnalyticsSearchOptionsWithSort,
            ),
          ),
        { total: 0, items: [] },
      ),
  }).data as ListAnalyticsTeamLeadershipResponse;
};

export const teamLeadershipMetricsQueryKeys = {
  all: ['analytics-team-leadership-metrics'] as const,
  detail: (teamId: string) =>
    [...teamLeadershipMetricsQueryKeys.all, teamId] as const,
};

export const useTeamLeadershipMetrics = (
  options: TeamMetricsOptions,
): TeamLeadershipMetrics => {
  const workingGroupClient =
    useAnalyticsOpensearch<AnalyticsTeamLeadershipResponse>(
      'wg-leadership',
    ).client;
  const interestGroupClient =
    useAnalyticsOpensearch<AnalyticsTeamLeadershipResponse>(
      'ig-leadership',
    ).client;

  return useSuspenseQuery({
    queryKey: teamLeadershipMetricsQueryKeys.detail(options.teamId),
    queryFn: (): Promise<TeamLeadershipMetrics> =>
      getTeamLeadershipMetrics(
        workingGroupClient,
        interestGroupClient,
        options,
      ),
  }).data;
};
