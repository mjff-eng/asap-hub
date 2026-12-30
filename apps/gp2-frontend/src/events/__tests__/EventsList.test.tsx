import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter } from 'react-router';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import {
  createAlgoliaResponse,
  createEventAlgoliaRecord,
  createEventListAlgoliaResponse,
} from '../../__fixtures__/algolia';
import { getEvents } from '../api';
import EventsList, { EventListProps } from '../EventsList';

jest.mock('../api');
jest.mock('../calendar/api');

const renderList = async (props: EventListProps) => {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{}}>
          <WhenReady>
            <MemoryRouter initialEntries={['/events']}>
              <EventsList {...props} />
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

describe('EventsList', () => {
  const mockGetEvents = getEvents as jest.MockedFunction<typeof getEvents>;
  it('renders events', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    await renderList({ currentTime: new Date() });
    expect(screen.getByRole('link', { name: 'Event 0' })).toBeInTheDocument();
  });

  it('shows the interest group that runs the event', async () => {
    mockGetEvents.mockResolvedValue(
      createAlgoliaResponse<'event'>([
        {
          ...createEventAlgoliaRecord(),
          interestGroup: { id: 'ig-1', title: 'My Interest Group' },
        },
      ]),
    );
    await renderList({ currentTime: new Date() });
    expect(
      screen.getByRole('link', { name: 'My Interest Group' }),
    ).toHaveAttribute('href', expect.stringMatching(/interest-groups\/ig-1$/));
  });

  it('shows the online events notice when asked to', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    await renderList({ currentTime: new Date(), showOnlineEventsNotice: true });
    expect(screen.getByText(/Events are online by default/)).toBeVisible();
  });

  it('subscribes to the given google calendar', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    await renderList({
      currentTime: new Date(),
      showOnlineEventsNotice: true,
      subscribeCalendarId: 'ig@group',
    });

    const subscribeButton = screen.getByRole('button', {
      name: /Subscribe calendar/i,
    });
    expect(subscribeButton).toHaveAccessibleName(/^Calendar Add/);
    await userEvent.click(subscribeButton);

    expect(
      screen.getByRole('link', { name: /Add to Google Calendar/i }),
    ).toHaveAttribute(
      'href',
      'https://calendar.google.com/calendar/r?cid=ig%40group',
    );
  });

  it('does not offer the calendar subscription without a calendar', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    await renderList({ currentTime: new Date(), showOnlineEventsNotice: true });
    expect(
      screen.queryByRole('button', { name: /Subscribe calendar/i }),
    ).not.toBeInTheDocument();
  });

  it('renders past events', async () => {
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
    await renderList({ currentTime: new Date(), past: true });
    expect(screen.getByRole('link', { name: 'Event 0' })).toBeInTheDocument();
  });
});
