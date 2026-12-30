import { disable, enable } from '@asap-hub/flags';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter } from 'react-router';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import { useSearch } from '../../hooks';
import { createEventListAlgoliaResponse } from '../../__fixtures__/algolia';
import { getEventMonthCounts, getEvents } from '../api';
import EventDirectory from '../EventDirectory';
import { EventListProps } from '../EventsList';

jest.mock('../api');
jest.mock('../../hooks/search');

const renderList = async (props: EventListProps) => {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{}}>
          <WhenReady>
            <MemoryRouter initialEntries={['/events']}>
              <EventDirectory {...props} />
            </MemoryRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );
  return waitFor(() =>
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument(),
  );
};
beforeEach(() => {
  jest.resetAllMocks();
});
const mockUseSearch = useSearch as jest.MockedFunction<typeof useSearch>;
const mockGetEvents = getEvents as jest.MockedFunction<typeof getEvents>;
const mockGetEventMonthCounts = getEventMonthCounts as jest.MockedFunction<
  typeof getEventMonthCounts
>;
const mockSearch = (
  overrides: Partial<ReturnType<typeof useSearch>> = {},
): ReturnType<typeof useSearch> => ({
  changeLocation: jest.fn(),
  filters: {},
  updateFilters: jest.fn(),
  toggleFilter: jest.fn(),
  searchQuery: '',
  debouncedSearchQuery: '',
  setSearchQuery: jest.fn(),
  tags: [],
  setTags: jest.fn(),
  ...overrides,
});
describe('EventDirectory', () => {
  it('handles filter switching', async () => {
    mockGetEvents.mockResolvedValueOnce(createEventListAlgoliaResponse(1));
    const mockToggleFilter = jest.fn();
    mockUseSearch.mockImplementation(() => ({
      changeLocation: jest.fn(),
      filters: {},
      updateFilters: jest.fn(),
      toggleFilter: mockToggleFilter,
      searchQuery: '',
      debouncedSearchQuery: '',
      setSearchQuery: jest.fn(),
      tags: [],
      setTags: jest.fn(),
    }));

    await renderList({ currentTime: new Date(), searchQuery: '' });
    await userEvent.click(screen.getByLabelText('GP2 Hub'));

    expect(mockToggleFilter).toHaveBeenLastCalledWith('GP2 Hub', 'eventType');
  });

  it('offers the working group and GP2 Hub event types behind a Filter button', async () => {
    mockGetEvents.mockResolvedValueOnce(createEventListAlgoliaResponse(1));
    mockUseSearch.mockImplementation(() => mockSearch());

    disable('GP2_INTEREST_GROUPS');

    await renderList({ currentTime: new Date() });
    await userEvent.click(screen.getByRole('button', { name: /^filter$/i }));

    expect(screen.getByLabelText('Working Groups')).toBeVisible();
    expect(screen.getByLabelText('GP2 Hub')).toBeVisible();
    expect(screen.queryByLabelText('Projects')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Interest Groups')).not.toBeInTheDocument();
  });

  it('offers the interest group event type when interest groups are enabled', async () => {
    mockGetEvents.mockResolvedValueOnce(createEventListAlgoliaResponse(1));
    const mockToggleFilter = jest.fn();
    mockUseSearch.mockImplementation(() =>
      mockSearch({ toggleFilter: mockToggleFilter }),
    );
    enable('GP2_INTEREST_GROUPS');

    await renderList({ currentTime: new Date() });
    await userEvent.click(screen.getByRole('button', { name: /^filter$/i }));
    await userEvent.click(screen.getByLabelText('Interest Groups'));

    expect(mockToggleFilter).toHaveBeenLastCalledWith(
      'Interest Groups',
      'eventType',
    );
  });

  it('does not fetch the event counts per month for upcoming events', async () => {
    mockGetEvents.mockResolvedValueOnce(createEventListAlgoliaResponse(1));
    mockUseSearch.mockImplementation(() => mockSearch());

    await renderList({ currentTime: new Date() });

    expect(mockGetEventMonthCounts).not.toHaveBeenCalled();
  });

  it('shows the online events notice for upcoming events', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    mockUseSearch.mockImplementation(() => mockSearch());

    await renderList({ currentTime: new Date() });

    expect(
      await screen.findByText(/Events are online by default/),
    ).toBeVisible();
  });

  it('does not show the online events notice for past events', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    mockGetEventMonthCounts.mockResolvedValue({});
    mockUseSearch.mockImplementation(() => mockSearch());

    await renderList({ currentTime: new Date(), past: true });

    expect(await screen.findByRole('link', { name: 'Event 0' })).toBeVisible();
    expect(
      screen.queryByText(/Events are online by default/),
    ).not.toBeInTheDocument();
  });

  describe('past events', () => {
    const year = new Date().getFullYear();

    it('shows the event counts per month for the search and event types', async () => {
      mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
      mockGetEventMonthCounts.mockResolvedValue({ [`${year}-01`]: 2 });
      mockUseSearch.mockImplementation(() =>
        mockSearch({
          debouncedSearchQuery: 'parkinson',
          filters: { eventType: ['Working Groups'] },
        }),
      );

      await renderList({ currentTime: new Date(), past: true });
      await userEvent.click(screen.getByRole('button', { name: /filter/i }));

      expect(
        await screen.findByRole('button', { name: /jan.*2 events/i }),
      ).toBeVisible();
      expect(mockGetEventMonthCounts).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          searchQuery: 'parkinson',
          eventType: ['Working Groups'],
          before: expect.any(String),
        }),
      );
    });

    it('stores the selected months in the url, keeping the event types', async () => {
      mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
      mockGetEventMonthCounts.mockResolvedValue({ [`${year}-01`]: 2 });
      const mockUpdateFilters = jest.fn();
      mockUseSearch.mockImplementation(() =>
        mockSearch({
          filters: {
            eventType: ['Working Groups'],
            filter: [`${year - 1}-03`],
          },
          updateFilters: mockUpdateFilters,
        }),
      );

      await renderList({ currentTime: new Date(), past: true });
      await userEvent.click(screen.getByRole('button', { name: /filter/i }));
      await userEvent.click(
        await screen.findByRole('button', { name: /jan.*2 events/i }),
      );

      expect(mockUpdateFilters).toHaveBeenCalledWith('/events', {
        eventType: ['Working Groups'],
        filter: [`${year - 1}-03`, `${year}-01`],
      });
    });

    it('lists the events of the selected months', async () => {
      mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
      mockGetEventMonthCounts.mockResolvedValue({});
      mockUseSearch.mockImplementation(() =>
        mockSearch({ filters: { filter: ['2025-04'] } }),
      );

      await renderList({ currentTime: new Date(), past: true });

      expect(mockGetEvents).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ filters: new Set(['2025-04']) }),
      );
      expect(screen.getByTestId('filter-count')).toHaveTextContent('1');
    });

    it('ignores event types and months from the url that the filter does not offer', async () => {
      mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
      mockGetEventMonthCounts.mockResolvedValue({});
      mockUseSearch.mockImplementation(() =>
        mockSearch({
          filters: {
            eventType: ['Projects', 'GP2 Hub'],
            filter: ['2025-01"', '2025-13', '2025-04'],
          },
        }),
      );

      await renderList({ currentTime: new Date(), past: true });

      expect(mockGetEvents).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          eventType: ['GP2 Hub'],
          filters: new Set(['2025-04']),
        }),
      );
      expect(mockGetEventMonthCounts).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ eventType: ['GP2 Hub'] }),
      );
      expect(screen.getByTestId('filter-count')).toHaveTextContent('2');
    });
  });
});
