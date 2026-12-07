import { resultsToStream, createCsvFileStream } from '@asap-hub/frontend-utils';
import {
  AnalyticsTeamLeadershipResponse,
  SortLeadershipAndMembership,
} from '@asap-hub/model';
import {
  AnalyticsLeadershipPageBody,
  MetricOption,
} from '@asap-hub/react-components';
import { analytics } from '@asap-hub/routing';
import { format } from 'date-fns';
import { FC, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import {
  useSearch,
  usePaginationParams,
  useOpensearchMetrics,
} from '../../hooks';
import { leadershipToCSV } from './export';
import TeamLeadership from './TeamLeadership';

const Leadership: FC<Record<string, never>> = () => {
  const navigate = useNavigate();
  const { metric: metricParam } = useParams<{
    metric: MetricOption;
  }>();
  const metric = (metricParam ?? 'working-group') as MetricOption;
  const { currentPage } = usePaginationParams();

  const [teamSort, setTeamSort] =
    useState<SortLeadershipAndMembership>('team_asc');
  const setMetric = (newMetric: MetricOption) => {
    void navigate(analytics({}).leadership({}).metric({ metric: newMetric }).$);
  };

  const { tags, setTags } = useSearch();
  const opensearchMetrics = useOpensearchMetrics();

  const exportResults = () =>
    resultsToStream<AnalyticsTeamLeadershipResponse>(
      createCsvFileStream(
        `leadership_${metric}_${format(new Date(), 'MMddyy')}.csv`,
        {
          header: true,
        },
      ),
      (paginationParams) => {
        const fetcher =
          metric === 'working-group'
            ? opensearchMetrics.getAnalyticsWorkingGroupLeadership
            : opensearchMetrics.getAnalyticsInterestGroupLeadership;
        return fetcher({
          tags,
          sort: teamSort,
          ...paginationParams,
        });
      },
      leadershipToCSV(metric),
    );

  const loadTags = async (tagQuery: string) => {
    const fetcher =
      metric === 'working-group'
        ? opensearchMetrics.getAnalyticsWorkingGroupLeadershipTagSuggestions
        : opensearchMetrics.getAnalyticsInterestGroupLeadershipTagSuggestions;
    const response = await fetcher(tagQuery);
    return response.map((value) => ({
      label: value,
      value,
    }));
  };

  return (
    <AnalyticsLeadershipPageBody
      tags={tags}
      setTags={setTags}
      loadTags={async (tagQuery) => loadTags(tagQuery)}
      metric={metric}
      setMetric={setMetric}
      exportResults={exportResults}
      currentPage={currentPage}
    >
      <TeamLeadership
        tags={tags}
        sort={teamSort}
        setSort={setTeamSort}
        metric={metric}
      />
    </AnalyticsLeadershipPageBody>
  );
};

export default Leadership;
