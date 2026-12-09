import { mockConsoleError } from '@asap-hub/dom-test-utils';
import {
  createCsvFileStream,
  createTestQueryClient,
} from '@asap-hub/frontend-utils';
import { QueryClientProvider } from '@tanstack/react-query';
import {
  performanceByDocumentType,
  userProductivityPerformance,
} from '@asap-hub/fixtures';
import {
  SortTeamProductivity,
  TeamProductivityResponse,
  UserProductivityResponse,
} from '@asap-hub/model';
import { analytics } from '@asap-hub/routing';
import { render, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { when } from 'jest-when';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';

import { Auth0Provider, WhenReady } from '../../../auth/test-utils';
import { OpensearchClient } from '../../utils/opensearch';
import {
  useOpensearchMetrics,
  useAnalyticsOpensearch,
} from '../../../hooks/opensearch';
import {
  getTeamProductivity,
  getTeamProductivityPerformance,
  getUserProductivity,
  getUserProductivityPerformance,
} from '../api';
import Productivity from '../Productivity';
import { AnalyticsSearchOptionsWithFiltering } from '../../utils/analytics-options';

jest.mock('@asap-hub/frontend-utils', () => {
  const original = jest.requireActual('@asap-hub/frontend-utils');
  return {
    ...original,
    createCsvFileStream: jest
      .fn()
      .mockImplementation(() => ({ write: jest.fn(), end: jest.fn() })),
  };
});

jest.mock('../api');

jest.mock('../../../hooks/opensearch', () => ({
  useOpensearchMetrics: jest.fn(),
  useAnalyticsOpensearch: jest.fn(),
}));

jest.mock('react-router', () => ({
  ...jest.requireActual('react-router'),
  useNavigate: jest.fn(),
}));

// Don't mock ../../../hooks at all - the real implementations respond to
// user interactions

const mockCreateCsvFileStream = createCsvFileStream as jest.MockedFunction<
  typeof createCsvFileStream
>;

mockConsoleError();

afterEach(() => {
  jest.clearAllMocks();
});

const mockGetTeamProductivity = getTeamProductivity as jest.MockedFunction<
  typeof getTeamProductivity
>;

const mockGetTeamProductivityPerformance =
  getTeamProductivityPerformance as jest.MockedFunction<
    typeof getTeamProductivityPerformance
  >;

const mockGetUserProductivity = getUserProductivity as jest.MockedFunction<
  typeof getUserProductivity
>;

const mockGetUserProductivityPerformance =
  getUserProductivityPerformance as jest.MockedFunction<
    typeof getUserProductivityPerformance
  >;

mockGetTeamProductivityPerformance.mockResolvedValue(performanceByDocumentType);
mockGetUserProductivityPerformance.mockResolvedValue(
  userProductivityPerformance,
);

const mockUseOpensearchMetrics = useOpensearchMetrics as jest.MockedFunction<
  typeof useOpensearchMetrics
>;

const mockUseAnalyticsOpensearch =
  useAnalyticsOpensearch as jest.MockedFunction<typeof useAnalyticsOpensearch>;

const mockNavigate = jest.fn();
const mockUseNavigate = useNavigate as jest.MockedFunction<typeof useNavigate>;

beforeEach(() => {
  mockUseOpensearchMetrics.mockReturnValue({
    getUserProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    getUserProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
    getUserProductivityPerformance: jest.fn().mockResolvedValue(undefined),
    getTeamProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    getTeamProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
    getTeamProductivityPerformance: jest.fn().mockResolvedValue(undefined),
    getPublicationCompliance: jest
      .fn()
      .mockResolvedValue({ items: [], total: 0 }),
    getPreprintCompliance: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    getAnalyticsWorkingGroupLeadership: jest
      .fn()
      .mockResolvedValue({ items: [], total: 0 }),
    getAnalyticsWorkingGroupLeadershipTagSuggestions: jest
      .fn()
      .mockResolvedValue([]),
    getAnalyticsInterestGroupLeadership: jest
      .fn()
      .mockResolvedValue({ items: [], total: 0 }),
    getAnalyticsInterestGroupLeadershipTagSuggestions: jest
      .fn()
      .mockResolvedValue([]),
    getMeetingRepAttendance: jest
      .fn()
      .mockResolvedValue({ items: [], total: 0 }),
    getMeetingRepAttendanceTagSuggestions: jest.fn().mockResolvedValue([]),
    getPreliminaryDataSharing: jest
      .fn()
      .mockResolvedValue({ items: [], total: 0 }),
    getUserCollaboration: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    getUserCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
    getUserCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
    getTeamCollaboration: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    getTeamCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
    getTeamCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
    getPresenterRepresentation: jest
      .fn()
      .mockResolvedValue({ items: [], total: 0 }),
    getPresenterRepresentationPerformance: jest
      .fn()
      .mockResolvedValue(undefined),
    getPresenterRepresentationTagSuggestions: jest.fn().mockResolvedValue([]),
    getAnalyticsAwards: jest.fn().mockResolvedValue({ items: [], total: 0 }),
  });
  mockUseAnalyticsOpensearch.mockReturnValue({
    client: {} as OpensearchClient<unknown>,
  });
  mockGetUserProductivity.mockResolvedValue({ items: [], total: 0 });
  mockGetTeamProductivity.mockResolvedValue({ items: [], total: 0 });
  mockNavigate.mockClear();
  mockUseNavigate.mockReturnValue(mockNavigate);
});

const defaultTeamOptions: AnalyticsSearchOptionsWithFiltering<SortTeamProductivity> =
  {
    pageSize: 10,
    currentPage: 0,
    timeRange: 'all',
    sort: 'team_asc',
    tags: [],
  };

const userProductivityResponse: UserProductivityResponse = {
  id: '1',
  name: 'Test User',
  isAlumni: false,
  teams: [
    {
      id: '1',
      team: 'Team A',
      isTeamInactive: false,
      isUserInactiveOnTeam: false,
      role: 'Collaborating PI',
    },
  ],
  asapOutput: 200,
  asapPublicOutput: 100,
  ratio: 0.5,
};

const teamProductivityResponse: TeamProductivityResponse = {
  id: '1',
  name: 'Team Alessi',
  isInactive: false,
  Article: 50,
  Bioinformatics: 0,
  Dataset: 0,
  'Lab Material': 0,
  Protocol: 0,
};

const renderPage = async (path: string) => {
  const result = render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{}}>
          <WhenReady>
            <MemoryRouter initialEntries={[path]}>
              <Routes>
                <Route
                  path="/analytics/productivity/:metric"
                  element={<Productivity />}
                />
              </Routes>
            </MemoryRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );

  await waitFor(() =>
    expect(result.queryByText(/loading/i)).not.toBeInTheDocument(),
  );

  return result;
};

describe('user productivity', () => {
  it('renders with user data', async () => {
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );
    expect(screen.getAllByText('User Productivity').length).toBe(2);
  });

  it('renders data for different time ranges', async () => {
    // Set up dynamic mock based on the timeRange parameter
    // NOTE: During initial render, multiple queries fire (all, 90d, etc)
    // We only test that changing dropdowns updates the data
    mockGetUserProductivity.mockImplementation(async (_client, options) => {
      if (options.timeRange === '30d') {
        return {
          items: [{ ...userProductivityResponse, asapOutput: 300 }],
          total: 1,
        };
      }
      return { items: [userProductivityResponse], total: 1 };
    });

    // Render the page with initial timeRange
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );

    // Wait for page to be fully rendered
    await waitFor(() => {
      expect(screen.getAllByText('User Productivity')).toHaveLength(2);
    });

    // Find and click the time range dropdown button
    const rangeButton = screen.getByRole('button', {
      name: /Since Hub Launch \(2020\)/i,
    });

    // Change to "Last 30 days" time range
    await act(async () => {
      await userEvent.click(rangeButton);
      await userEvent.click(screen.getByText(/Last 30 days/i));
    });

    // Wait for the new data to load with asapOutput: 300
    await waitFor(() => {
      expect(screen.getByText('300')).toBeInTheDocument();
    });

    // Change to "Last 90 days"
    await act(async () => {
      await userEvent.click(rangeButton);
      await userEvent.click(screen.getByText(/Last 90 days/i));
    });

    // Data should change back to default (timeRange='90d' returns default response)
    await waitFor(() => {
      expect(screen.getByText('200')).toBeInTheDocument();
    });
    expect(screen.queryByText('300')).not.toBeInTheDocument();
  });

  it('renders data for different document categories', async () => {
    // Set up dynamic mock based on the documentCategory parameter
    mockGetUserProductivity.mockImplementation(async (_client, options) => {
      if (options.documentCategory === 'protocol') {
        return {
          items: [{ ...userProductivityResponse, asapOutput: 75 }],
          total: 1,
        };
      }
      return { items: [userProductivityResponse], total: 1 };
    });

    // Render the page
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );

    // Wait for page to be fully rendered
    await waitFor(() => {
      expect(screen.getAllByText('User Productivity')).toHaveLength(2);
    });

    // Find and click the document category dropdown button
    const categoryButton = screen.getByRole('button', {
      name: /All/i,
    });

    // Change to "Protocol" document category
    await act(async () => {
      await userEvent.click(categoryButton);
      await userEvent.click(screen.getByText(/Protocol/));
    });

    // Wait for the new data to load with asapOutput: 75
    await waitFor(() => {
      expect(screen.getByText('75')).toBeInTheDocument();
    });

    // Change to "Article"
    await act(async () => {
      await userEvent.click(categoryButton);
      await userEvent.click(screen.getByText(/^Article$/));
    });

    // Data should change to default (documentCategory='article' returns default response)
    await waitFor(() => {
      expect(screen.getByText('200')).toBeInTheDocument();
    });
    expect(screen.queryByText('75')).not.toBeInTheDocument();
  });
});

describe('team productivity', () => {
  it('renders with team data', async () => {
    const label = 'Team Productivity';

    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );

    expect(screen.getAllByText(label).length).toBe(2);
  });

  it('renders data for different time ranges', async () => {
    when(mockGetTeamProductivity)
      .calledWith(expect.anything(), {
        ...defaultTeamOptions,
        outputType: 'all',
      })
      .mockResolvedValue({ items: [teamProductivityResponse], total: 1 });
    when(mockGetTeamProductivity)
      .calledWith(expect.anything(), {
        ...defaultTeamOptions,
        timeRange: '90d',
        outputType: 'all',
      })
      .mockResolvedValue({
        items: [
          {
            ...teamProductivityResponse,
            Article: 60,
          },
        ],
        total: 1,
      });
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );

    expect(await screen.findByText('50')).toBeVisible();
    expect(screen.queryByText('60')).not.toBeInTheDocument();

    const rangeButton = screen.getByRole('button', {
      name: /Since Hub Launch \(2020\) Chevron Down/i,
    });
    await act(async () => {
      await userEvent.click(rangeButton);
      await userEvent.click(screen.getByText(/Last 90 days/));
    });
    await waitFor(() =>
      expect(screen.getAllByText('Team Productivity')).toHaveLength(2),
    );

    expect(screen.getByText('60')).toBeVisible();
    expect(screen.queryByText('50')).not.toBeInTheDocument();

    await act(async () => {
      await userEvent.click(rangeButton);
      await userEvent.click(screen.getByText(/Since Hub Launch \(2020\)/i));
    });
    await waitFor(() =>
      expect(screen.getAllByText('Team Productivity')).toHaveLength(2),
    );

    expect(screen.getByText('50')).toBeVisible();
    expect(screen.queryByText('60')).not.toBeInTheDocument();
  });

  it('renders data for different output types', async () => {
    when(mockGetTeamProductivity)
      .calledWith(expect.anything(), {
        ...defaultTeamOptions,
        outputType: 'all',
      })
      .mockResolvedValue({ items: [teamProductivityResponse], total: 1 });
    when(mockGetTeamProductivity)
      .calledWith(expect.anything(), {
        ...defaultTeamOptions,
        outputType: 'public',
      })
      .mockResolvedValue({
        items: [
          {
            ...teamProductivityResponse,
            Article: 60,
          },
        ],
        total: 1,
      });
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );

    expect(await screen.findByText('50')).toBeVisible();
    expect(screen.queryByText('60')).not.toBeInTheDocument();

    const outputTypeButton = screen.getByRole('button', {
      name: /ASAP Output chevron down/i,
    });
    await act(async () => {
      await userEvent.click(outputTypeButton);
      await userEvent.click(screen.getByText(/ASAP Public Output/i));
    });
    await waitFor(() =>
      expect(screen.getAllByText('Team Productivity')).toHaveLength(2),
    );

    expect(screen.getByText('60')).toBeVisible();
    expect(screen.queryByText('50')).not.toBeInTheDocument();

    await act(async () => {
      await userEvent.click(outputTypeButton);
      await userEvent.click(screen.getByText(/ASAP Output/));
    });
    await waitFor(() =>
      expect(screen.getAllByText('Team Productivity')).toHaveLength(2),
    );

    expect(screen.getByText('50')).toBeVisible();
    expect(screen.queryByText('60')).not.toBeInTheDocument();
  });
});

describe('metric switching', () => {
  it('navigates to team metric when metric dropdown is changed from user to team', async () => {
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );

    await waitFor(() => {
      expect(screen.getAllByText('User Productivity')).toHaveLength(2);
    });

    // Find the metric dropdown textbox by looking for it near the "Metric" label
    const metricSubtitle = screen.getByText('Metric');
    const metricContainer = metricSubtitle.parentElement;
    const metricDropdown = within(metricContainer!).getByRole('combobox', {
      hidden: false,
    });
    expect(metricDropdown).toBeInTheDocument();

    // Click the dropdown to open it
    await act(async () => {
      await userEvent.click(metricDropdown);
    });

    // Wait for the dropdown options to appear and click "Team Productivity"
    await waitFor(() => {
      expect(screen.getByText('Team Productivity')).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByText('Team Productivity'));
    });

    // Verify that navigate was called with the correct route
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        analytics({}).productivity({}).metric({ metric: 'team' }).$,
      );
    });
  });

  it('navigates to user metric when metric dropdown is changed from team to user', async () => {
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );

    await waitFor(() => {
      expect(screen.getAllByText('Team Productivity')).toHaveLength(2);
    });

    // Find the metric dropdown textbox by looking for it near the "Metric" label
    const metricSubtitle = screen.getByText('Metric');
    const metricContainer = metricSubtitle.parentElement;
    const metricDropdown = within(metricContainer!).getByRole('combobox', {
      hidden: false,
    });
    expect(metricDropdown).toBeInTheDocument();

    // Click the dropdown to open it
    await act(async () => {
      await userEvent.click(metricDropdown);
    });

    // Wait for the dropdown options to appear and click "User Productivity"
    await waitFor(() => {
      expect(screen.getByText('User Productivity')).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByText('User Productivity'));
    });

    // Verify that navigate was called with the correct route
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        analytics({}).productivity({}).metric({ metric: 'user' }).$,
      );
    });
  });
});

describe('search', () => {
  const getSearchBox = () => {
    const searchContainer = screen.getByRole('search') as HTMLElement;
    return within(searchContainer).getByRole('combobox') as HTMLInputElement;
  };
  it('allows typing in search queries', async () => {
    const mockGetTeamTagSuggestions = jest
      .fn()
      .mockResolvedValue(['tag1', 'tag2']);
    mockUseOpensearchMetrics.mockReturnValue({
      ...mockUseOpensearchMetrics(),
      getTeamProductivityTagSuggestions: mockGetTeamTagSuggestions,
    } as unknown as ReturnType<typeof useOpensearchMetrics>);

    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );
    const searchBox = getSearchBox();
    await act(async () => {
      await userEvent.type(searchBox, 'test123');
    });
    await waitFor(() =>
      expect(mockGetTeamTagSuggestions).toHaveBeenCalledWith('test123'),
    );
  });
});

describe('csv export', () => {
  it('exports analytics for user', async () => {
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );
    await act(async () => {
      await userEvent.click(screen.getByText(/csv/i));
    });
    expect(mockCreateCsvFileStream).toHaveBeenCalledWith(
      expect.stringMatching(/productivity_user_\d+\.csv/),
      expect.anything(),
    );
  });

  it('exports analytics for teams', async () => {
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );
    const input = screen.getAllByRole('combobox', { hidden: false })[0];

    await act(async () => {
      input && (await userEvent.click(input));
      await userEvent.click(screen.getByText(/csv/i));
    });
    expect(mockCreateCsvFileStream).toHaveBeenCalledWith(
      expect.stringMatching(/productivity_team_\d+\.csv/),
      expect.anything(),
    );
  });

  it('exports user productivity analytics', async () => {
    // Mock OpenSearch metrics methods
    const mockGetUserProductivityOS = jest.fn().mockResolvedValue({
      items: [
        {
          id: 'user-1',
          name: 'Alice OpenSearch',
          isAlumni: false,
          teams: [
            {
              id: 'team-1',
              team: 'Team OpenSearch',
              role: 'Lead PI (Core Leadership)',
              isTeamInactive: false,
              isUserInactiveOnTeam: false,
            },
          ],
          asapOutput: 150,
          asapPublicOutput: 100,
          ratio: 0.67,
        },
      ],
      total: 1,
    });

    const mockGetUserProductivityPerformanceOS = jest.fn().mockResolvedValue({
      asapOutput: {
        belowAverageMin: 0,
        belowAverageMax: 50,
        averageMin: 50,
        averageMax: 100,
        aboveAverageMin: 100,
        aboveAverageMax: 200,
      },
      asapPublicOutput: {
        belowAverageMin: 0,
        belowAverageMax: 30,
        averageMin: 30,
        averageMax: 70,
        aboveAverageMin: 70,
        aboveAverageMax: 150,
      },
      ratio: {
        belowAverageMin: 0,
        belowAverageMax: 0.5,
        averageMin: 0.5,
        averageMax: 0.75,
        aboveAverageMin: 0.75,
        aboveAverageMax: 1.0,
      },
    });

    mockUseOpensearchMetrics.mockReturnValue({
      getUserProductivity: mockGetUserProductivityOS,
      getUserProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserProductivityPerformance: mockGetUserProductivityPerformanceOS,
      getTeamProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      getTeamProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamProductivityPerformance: jest.fn().mockResolvedValue(undefined),
      getPublicationCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPreprintCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getAnalyticsInterestGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsInterestGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getMeetingRepAttendance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getMeetingRepAttendanceTagSuggestions: jest.fn().mockResolvedValue([]),
      getPreliminaryDataSharing: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getTeamCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getPresenterRepresentation: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPresenterRepresentationPerformance: jest
        .fn()
        .mockResolvedValue(undefined),
      getPresenterRepresentationTagSuggestions: jest.fn().mockResolvedValue([]),
      getAnalyticsAwards: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    });

    // Render the page
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );

    // Wait for page to be fully rendered
    await waitFor(() => {
      expect(screen.getAllByText('User Productivity')).toHaveLength(2);
    });

    // Clear only the Algolia mock after initial render to isolate CSV export behavior
    mockGetUserProductivity.mockClear();

    // Click CSV export button
    await act(async () => {
      await userEvent.click(screen.getByText(/csv/i));
    });

    // Verify createCsvFileStream was called with correct filename
    expect(mockCreateCsvFileStream).toHaveBeenCalledWith(
      expect.stringMatching(/productivity_user_\d+\.csv/),
      expect.anything(),
    );

    // Verify OpenSearch getUserProductivity was called with correct parameters during CSV export
    expect(mockGetUserProductivityOS).toHaveBeenCalledWith({
      sort: 'user_asc',
      timeRange: 'all',
      documentCategory: 'all',
      tags: [],
      currentPage: expect.any(Number),
      pageSize: 200,
    });

    // Verify Algolia getUserProductivity was NOT called during CSV export
    expect(mockGetUserProductivity).not.toHaveBeenCalled();
  });

  it('exports team productivity analytics', async () => {
    // Mock OpenSearch metrics methods for team productivity
    const mockGetTeamProductivityOS = jest.fn().mockResolvedValue({
      items: [
        {
          id: 'team-1',
          name: 'Team OpenSearch',
          isInactive: false,
          Article: 25,
          Bioinformatics: 10,
          Dataset: 5,
          'Lab Material': 3,
          Protocol: 8,
        },
      ],
      total: 1,
    });

    const mockGetTeamProductivityPerformanceOS = jest.fn().mockResolvedValue({
      article: {
        belowAverageMin: 0,
        belowAverageMax: 10,
        averageMin: 10,
        averageMax: 20,
        aboveAverageMin: 20,
        aboveAverageMax: 50,
      },
      bioinformatics: {
        belowAverageMin: 0,
        belowAverageMax: 5,
        averageMin: 5,
        averageMax: 10,
        aboveAverageMin: 10,
        aboveAverageMax: 25,
      },
      dataset: {
        belowAverageMin: 0,
        belowAverageMax: 3,
        averageMin: 3,
        averageMax: 7,
        aboveAverageMin: 7,
        aboveAverageMax: 15,
      },
      labMaterial: {
        belowAverageMin: 0,
        belowAverageMax: 2,
        averageMin: 2,
        averageMax: 5,
        aboveAverageMin: 5,
        aboveAverageMax: 10,
      },
      protocol: {
        belowAverageMin: 0,
        belowAverageMax: 4,
        averageMin: 4,
        averageMax: 8,
        aboveAverageMin: 8,
        aboveAverageMax: 20,
      },
    });

    mockUseOpensearchMetrics.mockReturnValue({
      getUserProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      getUserProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserProductivityPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamProductivity: mockGetTeamProductivityOS,
      getTeamProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamProductivityPerformance: mockGetTeamProductivityPerformanceOS,
      getPublicationCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPreprintCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getAnalyticsInterestGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsInterestGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getMeetingRepAttendance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getMeetingRepAttendanceTagSuggestions: jest.fn().mockResolvedValue([]),
      getPreliminaryDataSharing: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getTeamCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getPresenterRepresentation: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPresenterRepresentationPerformance: jest
        .fn()
        .mockResolvedValue(undefined),
      getPresenterRepresentationTagSuggestions: jest.fn().mockResolvedValue([]),
      getAnalyticsAwards: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    });

    // Render the page
    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );

    // Wait for page to be fully rendered
    await waitFor(() => {
      expect(screen.getAllByText('Team Productivity')).toHaveLength(2);
    });

    // Clear only the Algolia mock after initial render to isolate CSV export behavior
    mockGetTeamProductivity.mockClear();

    // Click CSV export button
    await act(async () => {
      await userEvent.click(screen.getByText(/csv/i));
    });

    // Verify createCsvFileStream was called with correct filename
    await waitFor(() => {
      expect(mockCreateCsvFileStream).toHaveBeenCalledWith(
        expect.stringMatching(/productivity_team_\d+\.csv/),
        expect.anything(),
      );
    });

    // Verify OpenSearch getTeamProductivity was called for CSV export
    // Note: Team CSV export currently uses default pageSize (10) - unlike user export which uses 200
    // This is a potential bug for consistency
    expect(mockGetTeamProductivityOS).toHaveBeenCalledWith(
      expect.objectContaining({
        sort: 'team_asc',
        timeRange: 'all',
        outputType: 'all',
        tags: [],
        pageSize: 200,
      }),
    );

    // Verify Algolia getTeamProductivity was NOT called during CSV export
    expect(mockGetTeamProductivity).not.toHaveBeenCalled();
  });
});

describe('tag suggestions', () => {
  const getSearchBox = () => {
    const searchContainer = screen.getByRole('search') as HTMLElement;
    return within(searchContainer).getByRole('combobox') as HTMLInputElement;
  };

  it('uses OpenSearch for user productivity tag suggestions', async () => {
    const mockGetUserProductivityTagSuggestions = jest
      .fn()
      .mockResolvedValue(['User One', 'User Two']);

    mockUseOpensearchMetrics.mockReturnValue({
      getUserProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      getUserProductivityTagSuggestions: mockGetUserProductivityTagSuggestions,
      getUserProductivityPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      getTeamProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamProductivityPerformance: jest.fn().mockResolvedValue(undefined),
      getPublicationCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPreprintCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getAnalyticsInterestGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsInterestGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getMeetingRepAttendance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getMeetingRepAttendanceTagSuggestions: jest.fn().mockResolvedValue([]),
      getPreliminaryDataSharing: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getTeamCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getPresenterRepresentation: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPresenterRepresentationPerformance: jest
        .fn()
        .mockResolvedValue(undefined),
      getPresenterRepresentationTagSuggestions: jest.fn().mockResolvedValue([]),
      getAnalyticsAwards: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    });

    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'user' }).$,
    );

    const searchBox = getSearchBox();
    await act(async () => {
      await userEvent.type(searchBox, 'test123');
    });

    await waitFor(() => {
      expect(mockGetUserProductivityTagSuggestions).toHaveBeenCalled();
    });
  });

  it('uses OpenSearch for team productivity tag suggestions', async () => {
    const mockGetTeamProductivityTagSuggestions = jest
      .fn()
      .mockResolvedValue(['Team Alpha', 'Team Beta']);

    mockUseOpensearchMetrics.mockReturnValue({
      getUserProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      getUserProductivityTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserProductivityPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamProductivity: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      getTeamProductivityTagSuggestions: mockGetTeamProductivityTagSuggestions,
      getTeamProductivityPerformance: jest.fn().mockResolvedValue(undefined),
      getPublicationCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPreprintCompliance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsWorkingGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getAnalyticsInterestGroupLeadership: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getAnalyticsInterestGroupLeadershipTagSuggestions: jest
        .fn()
        .mockResolvedValue([]),
      getMeetingRepAttendance: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getMeetingRepAttendanceTagSuggestions: jest.fn().mockResolvedValue([]),
      getPreliminaryDataSharing: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getUserCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getUserCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getTeamCollaboration: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getTeamCollaborationTagSuggestions: jest.fn().mockResolvedValue([]),
      getTeamCollaborationPerformance: jest.fn().mockResolvedValue(undefined),
      getPresenterRepresentation: jest
        .fn()
        .mockResolvedValue({ items: [], total: 0 }),
      getPresenterRepresentationPerformance: jest
        .fn()
        .mockResolvedValue(undefined),
      getPresenterRepresentationTagSuggestions: jest.fn().mockResolvedValue([]),
      getAnalyticsAwards: jest.fn().mockResolvedValue({ items: [], total: 0 }),
    });

    await renderPage(
      analytics({}).productivity({}).metric({ metric: 'team' }).$,
    );

    const searchBox = getSearchBox();
    await act(async () => {
      await userEvent.type(searchBox, 'test123');
    });

    await waitFor(() => {
      expect(mockGetTeamProductivityTagSuggestions).toHaveBeenCalled();
    });
  });
});
