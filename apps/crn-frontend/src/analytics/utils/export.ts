import { GetListOptions } from '@asap-hub/frontend-utils';
import {
  AwardTypeOption,
  AwardsResponse,
  LimitedTimeRangeOption,
  ListResponse,
  MeetingRepAttendanceResponse,
  MetricExportKeys,
  metricsSheetName,
  PreliminaryDataSharingDataObject,
  PreprintComplianceResponse,
  PublicationComplianceResponse,
  TimeRangeOption,
} from '@asap-hub/model';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';
import { OpensearchMetricsFacade } from '../../hooks/opensearch';
import { teamAwardsToCSV } from '../awards/export';
import {
  preliminaryDataSharingToCSV,
  teamCollaborationAcrossTeamToCSV,
  teamCollaborationWithinTeamToCSV,
  userCollaborationToCSV,
} from '../collaboration/export';
import {
  engagementToCSV,
  meetingRepAttendanceToCSV,
} from '../engagement/export';
import { leadershipToCSV } from '../leadership/export';
import {
  preprintComplianceToCSV,
  publicationComplianceToCSV,
} from '../open-science/export';
import {
  teamProductivityToCSV,
  userProductivityToCSV,
} from '../productivity/export';

const PAGE_SIZE = 200;

export const getAllData = async <T>(
  getResults: ({
    currentPage,
    pageSize,
  }: Pick<GetListOptions, 'currentPage' | 'pageSize'>) => Promise<
    ListResponse<T> | undefined
  >,
  transform: (result: T) => Record<string, unknown> | Record<string, unknown>[],
) => {
  let allData: unknown[] = [];
  let morePages = true;
  let currentPage = 0;
  while (morePages) {
    // eslint-disable-next-line no-await-in-loop
    const data = await getResults({
      currentPage,
      pageSize: PAGE_SIZE,
    });
    if (data) {
      const nbPages = data.total / PAGE_SIZE;
      allData = allData.concat(...data.items.map(transform));
      currentPage += 1;
      morePages = currentPage <= nbPages;
    } else {
      morePages = false;
    }
  }

  return allData;
};

const SHEET_NAME_MAX_LENGTH = 31;

export const toSheetName = (label: string, usedNames: Set<string>) => {
  const base =
    label
      .replace(/[\\/?*[\]:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, SHEET_NAME_MAX_LENGTH)
      .trim() || 'Awards';

  let name = base;
  for (let count = 2; usedNames.has(name.toLowerCase()); count += 1) {
    const suffix = ` (${count})`;
    name = `${base
      .slice(0, SHEET_NAME_MAX_LENGTH - suffix.length)
      .trim()}${suffix}`;
  }
  usedNames.add(name.toLowerCase());
  return name;
};

export const downloadAnalyticsXLSX =
  ({ opensearchMetrics }: { opensearchMetrics: OpensearchMetricsFacade }) =>
  async (
    timeRange: TimeRangeOption,
    metrics: Set<MetricExportKeys>,
    awards: ReadonlyArray<AwardTypeOption> = [],
  ) => {
    const workbook = XLSX.utils.book_new();

    const documentCategory = 'all';
    const outputType = 'all';
    const sort = 'team_asc';
    const tags: string[] = [];

    const processMetric = async <T, V>(
      metricKey: MetricExportKeys,
      fetchPerformance: () => Promise<T | undefined>,
      fetchAllData: (
        paginationParams: Pick<GetListOptions, 'currentPage' | 'pageSize'>,
      ) => Promise<ListResponse<V> | undefined>,
      transform: (
        performance: T,
      ) => (result: V) => Record<string, unknown> | Record<string, unknown>[],
    ) => {
      const performance = await fetchPerformance();
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const data = await getAllData(fetchAllData, transform(performance!));
      const worksheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        metricsSheetName[metricKey],
      );
    };
    const metricHandlers: Record<MetricExportKeys, () => Promise<void>> = {
      'user-productivity': () =>
        processMetric(
          'user-productivity',
          () =>
            opensearchMetrics.getUserProductivityPerformance({
              timeRange,
              documentCategory: 'all',
            }),
          (paginationParams) =>
            opensearchMetrics.getUserProductivity({
              timeRange,
              documentCategory,
              sort,
              tags,
              ...paginationParams,
            }),
          userProductivityToCSV,
        ),
      'team-productivity': () =>
        processMetric(
          'team-productivity',
          () =>
            opensearchMetrics.getTeamProductivityPerformance({
              timeRange,
              outputType: 'all',
            }),
          (paginationParams) =>
            opensearchMetrics.getTeamProductivity({
              timeRange,
              outputType: 'all',
              sort,
              tags,
              ...paginationParams,
            }),
          teamProductivityToCSV,
        ),
      'user-collaboration-within': () =>
        processMetric(
          'user-collaboration-within',
          () =>
            opensearchMetrics.getUserCollaborationPerformance({
              timeRange,
              documentCategory: 'all',
            }),
          (paginationParams) =>
            opensearchMetrics.getUserCollaboration({
              timeRange,
              documentCategory,
              sort,
              tags,
              ...paginationParams,
            }),
          (performance) =>
            userCollaborationToCSV(
              'within-team',
              performance,
              documentCategory,
            ),
        ),
      'user-collaboration-across': () =>
        processMetric(
          'user-collaboration-across',
          () =>
            opensearchMetrics.getUserCollaborationPerformance({
              timeRange,
              documentCategory: 'all',
            }),
          (paginationParams) =>
            opensearchMetrics.getUserCollaboration({
              timeRange,
              documentCategory,
              sort,
              tags,
              ...paginationParams,
            }),
          (performance) =>
            userCollaborationToCSV(
              'across-teams',
              performance,
              documentCategory,
            ),
        ),
      'team-collaboration-within': () =>
        processMetric(
          'team-collaboration-within',
          () =>
            opensearchMetrics.getTeamCollaborationPerformance({
              timeRange,
              outputType,
            }),
          (paginationParams) =>
            opensearchMetrics.getTeamCollaboration({
              timeRange,
              outputType,
              sort,
              tags,
              ...paginationParams,
            }),
          (performance) =>
            teamCollaborationWithinTeamToCSV(performance, outputType),
        ),
      'team-collaboration-across': () =>
        processMetric(
          'team-collaboration-across',
          () =>
            opensearchMetrics.getTeamCollaborationPerformance({
              timeRange,
              outputType: 'all',
            }),
          (paginationParams) =>
            opensearchMetrics.getTeamCollaboration({
              timeRange,
              outputType,
              sort,
              tags,
              ...paginationParams,
            }),
          (performance) =>
            teamCollaborationAcrossTeamToCSV(performance, outputType),
        ),
      'wg-leadership': () =>
        processMetric(
          'wg-leadership',
          async () => undefined,
          (paginationParams) =>
            opensearchMetrics.getAnalyticsWorkingGroupLeadership({
              tags,
              ...paginationParams,
            }),
          () => leadershipToCSV('working-group'),
        ),
      'ig-leadership': () =>
        processMetric(
          'ig-leadership',
          async () => undefined,
          (paginationParams) =>
            opensearchMetrics.getAnalyticsInterestGroupLeadership({
              tags,
              ...paginationParams,
            }),
          () => leadershipToCSV('interest-group'),
        ),
      engagement: () =>
        processMetric(
          'engagement',
          () =>
            opensearchMetrics.getPresenterRepresentationPerformance({
              timeRange,
            }),
          (paginationParams) =>
            opensearchMetrics.getPresenterRepresentation({
              timeRange,
              sort,
              tags,
              ...paginationParams,
            }),
          (performance) => engagementToCSV(performance),
        ),
      'publication-compliance': () =>
        processMetric<
          PublicationComplianceResponse,
          PublicationComplianceResponse
        >(
          'publication-compliance',
          async () => undefined,
          (paginationParams) =>
            opensearchMetrics.getPublicationCompliance({
              timeRange,
              tags,
              ...paginationParams,
              sort: 'team_asc',
            }),
          () => publicationComplianceToCSV,
        ),
      'preprint-compliance': () =>
        processMetric<PreprintComplianceResponse, PreprintComplianceResponse>(
          'preprint-compliance',
          async () => undefined,
          (paginationParams) =>
            opensearchMetrics.getPreprintCompliance({
              tags,
              timeRange,
              ...paginationParams,
              sort: 'team_asc',
            }),
          () => preprintComplianceToCSV,
        ),
      'preliminary-data-sharing': () =>
        processMetric<
          PreliminaryDataSharingDataObject,
          PreliminaryDataSharingDataObject
        >(
          'preliminary-data-sharing',
          async () => undefined,
          (paginationParams) =>
            opensearchMetrics.getPreliminaryDataSharing({
              tags,
              timeRange: timeRange as LimitedTimeRangeOption,
              ...paginationParams,
            }),
          () => preliminaryDataSharingToCSV,
        ),
      attendance: () =>
        processMetric<
          MeetingRepAttendanceResponse,
          MeetingRepAttendanceResponse
        >(
          'attendance',
          async () => undefined,
          (paginationParams) =>
            opensearchMetrics.getMeetingRepAttendance({
              tags,
              timeRange: timeRange as LimitedTimeRangeOption,
              ...paginationParams,
              sort: 'team_asc',
            }),
          () => meetingRepAttendanceToCSV,
        ),
    };

    for (const metric of metrics) {
      // eslint-disable-next-line no-await-in-loop
      await metricHandlers[metric]();
    }

    const usedSheetNames = new Set(
      [...metrics].map((metric) => metricsSheetName[metric].toLowerCase()),
    );
    for (const award of awards) {
      // eslint-disable-next-line no-await-in-loop
      const data = await getAllData<AwardsResponse>(
        (paginationParams) =>
          opensearchMetrics.getAnalyticsAwards({
            awardType: award.value,
            tags,
            timeRange,
            sort,
            ...paginationParams,
          }),
        teamAwardsToCSV,
      );
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(data),
        toSheetName(award.label, usedSheetNames),
      );
    }

    XLSX.writeFile(
      workbook,
      `crn-analytics-${timeRange}-${format(new Date(), 'MMddyy')}.xlsx`,
    );
  };

export const getPerformanceRanking = (
  percentage: number | null,
  isLimitedData: boolean,
) => {
  if (isLimitedData || percentage === null) {
    return 'Limited Data';
  }
  if (percentage >= 90) {
    return 'Outstanding';
  }
  if (percentage >= 80) {
    return 'Adequate';
  }
  return 'Needs Improvement';
};

export const formatPercentage = (percentage: number | null) =>
  percentage === null ? 'N/A' : `${percentage}%`;
