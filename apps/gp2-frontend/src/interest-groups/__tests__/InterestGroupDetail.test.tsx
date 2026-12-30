import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import {
  createAlgoliaResponse,
  createEventAlgoliaRecord,
  createEventListAlgoliaResponse,
} from '../../__fixtures__/algolia';
import { getEvents } from '../../events/api';
import { getInterestGroup } from '../api';
import InterestGroupDetail from '../InterestGroupDetail';

jest.mock('../api');
jest.mock('../../events/api');

const mockGetInterestGroup = getInterestGroup as jest.MockedFunction<
  typeof getInterestGroup
>;
const mockGetEvents = getEvents as jest.MockedFunction<typeof getEvents>;

const renderInterestGroupDetail = async (
  interestGroupId: string,
  path = gp2Routing.interestGroups({}).interestGroup({ interestGroupId }).$,
) => {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{}}>
          <WhenReady>
            <MemoryRouter initialEntries={[path]}>
              <Routes>
                <Route
                  path={`${gp2Routing.interestGroups.template}${
                    gp2Routing.interestGroups({}).interestGroup.template
                  }/*`}
                  element={<InterestGroupDetail currentTime={new Date()} />}
                />
              </Routes>
            </MemoryRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );
  await waitFor(
    () => expect(screen.queryByText(/loading/i)).not.toBeInTheDocument(),
    { timeout: 30_000 },
  );
};

beforeEach(() => {
  jest.resetAllMocks();
  mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(1));
});

it('renders the interest group title in the header', async () => {
  mockGetInterestGroup.mockResolvedValueOnce(
    gp2Fixtures.createInterestGroupResponse({
      id: 'ig-1',
      title: 'Polygenic Risk',
    }),
  );

  await renderInterestGroupDetail('ig-1');

  expect(screen.getByRole('heading', { name: 'Polygenic Risk' })).toBeVisible();
  expect(mockGetInterestGroup).toHaveBeenCalledWith('ig-1', expect.anything());
});

it('opens the overview tab with the interest group details', async () => {
  mockGetInterestGroup.mockResolvedValueOnce(
    gp2Fixtures.createInterestGroupResponse({
      id: 'ig-1',
      description: 'A group about polygenic risk.',
    }),
  );

  await renderInterestGroupDetail('ig-1');

  expect(
    await screen.findByText('A group about polygenic risk.'),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(screen.getByRole('heading', { name: 'Leaders' })).toBeVisible();
});

it('renders the not found page when the interest group does not exist', async () => {
  mockGetInterestGroup.mockResolvedValueOnce(undefined);

  await renderInterestGroupDetail('unknown');

  expect(screen.getByText(/can’t seem to find that page/i)).toBeVisible();
});

it('renders the not found page for an unknown tab', async () => {
  mockGetInterestGroup.mockResolvedValueOnce(
    gp2Fixtures.createInterestGroupResponse({ id: 'ig-1' }),
  );

  await renderInterestGroupDetail('ig-1', '/interest-groups/ig-1/unknown');

  expect(
    await screen.findByText(/can’t seem to find that page/i),
  ).toBeVisible();
});

it('shows the number of upcoming and past events in the tabs', async () => {
  mockGetInterestGroup.mockResolvedValueOnce(
    gp2Fixtures.createInterestGroupResponse({ id: 'ig-1' }),
  );
  mockGetEvents
    .mockResolvedValueOnce(createEventListAlgoliaResponse(2))
    .mockResolvedValueOnce(createEventListAlgoliaResponse(3));

  await renderInterestGroupDetail('ig-1');

  expect(
    await screen.findByRole('link', { name: 'Upcoming Events (2)' }),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Past Events (3)' })).toBeVisible();
});

it('constrains the events to the interest group', async () => {
  mockGetInterestGroup.mockResolvedValueOnce(
    gp2Fixtures.createInterestGroupResponse({ id: 'ig-1' }),
  );

  await renderInterestGroupDetail('ig-1');

  await waitFor(() =>
    expect(mockGetEvents).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ constraint: { interestGroupId: 'ig-1' } }),
    ),
  );
});

it.each`
  tab           | name
  ${'upcoming'} | ${/upcoming events \(1\)/i}
  ${'past'}     | ${/past events \(1\)/i}
`('lists the $tab events linking to the event page', async ({ name }) => {
  mockGetInterestGroup.mockResolvedValueOnce(
    gp2Fixtures.createInterestGroupResponse({ id: 'ig-1' }),
  );
  mockGetEvents.mockResolvedValue(
    createAlgoliaResponse<'event'>([
      { ...createEventAlgoliaRecord(), id: 'event-1', title: 'IG Meeting' },
    ]),
  );

  await renderInterestGroupDetail('ig-1');
  await userEvent.click(await screen.findByRole('link', { name }));

  expect(
    await screen.findByRole(
      'link',
      { name: 'IG Meeting' },
      { timeout: 30_000 },
    ),
  ).toHaveAttribute(
    'href',
    gp2Routing.events({}).event({ eventId: 'event-1' }).$,
  );
});

it.each`
  tab           | title                   | description
  ${'upcoming'} | ${'No upcoming events'} | ${"Upcoming events will appear here once they're scheduled."}
  ${'past'}     | ${'No past events'}     | ${"Past events will appear here once they've taken place."}
`(
  'shows the empty state when the interest group has no $tab events',
  async ({ tab, title, description }) => {
    mockGetInterestGroup.mockResolvedValueOnce(
      gp2Fixtures.createInterestGroupResponse({ id: 'ig-1' }),
    );
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(0));

    await renderInterestGroupDetail('ig-1', `/interest-groups/ig-1/${tab}`);

    expect(await screen.findByText(title)).toBeVisible();
    expect(screen.getByText(description)).toBeVisible();
  },
);

describe('upcoming events calendar subscription', () => {
  const calendar = {
    id: 'calendar-1',
    name: 'IG calendar',
    googleCalendarId: 'ig@group.calendar.google.com',
  };

  it.each`
    status        | active
    ${'active'}   | ${true}
    ${'inactive'} | ${false}
  `(
    'subscribes to the google calendar of an $status interest group',
    async ({ active }) => {
      mockGetInterestGroup.mockResolvedValueOnce(
        gp2Fixtures.createInterestGroupResponse({
          id: 'ig-1',
          active,
          calendar,
        }),
      );

      await renderInterestGroupDetail('ig-1', '/interest-groups/ig-1/upcoming');
      expect(
        await screen.findByText(/Events are online by default/),
      ).toBeVisible();
      await userEvent.click(
        screen.getByRole('button', { name: /Subscribe calendar/i }),
      );

      expect(
        screen.getByRole('link', { name: /Add to Google Calendar/i }),
      ).toHaveAttribute(
        'href',
        'https://calendar.google.com/calendar/r?cid=ig%40group.calendar.google.com',
      );
    },
  );

  it('does not offer the subscription when there are no upcoming events', async () => {
    mockGetInterestGroup.mockResolvedValueOnce(
      gp2Fixtures.createInterestGroupResponse({ id: 'ig-1', calendar }),
    );
    mockGetEvents.mockResolvedValue(createEventListAlgoliaResponse(0));

    await renderInterestGroupDetail('ig-1', '/interest-groups/ig-1/upcoming');

    expect(await screen.findByText('No upcoming events')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: /Subscribe calendar/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Events are online by default/),
    ).not.toBeInTheDocument();
  });

  it('does not offer the subscription or the notice on past events', async () => {
    mockGetInterestGroup.mockResolvedValueOnce(
      gp2Fixtures.createInterestGroupResponse({ id: 'ig-1', calendar }),
    );
    mockGetEvents.mockResolvedValue(
      createAlgoliaResponse<'event'>([
        { ...createEventAlgoliaRecord(), id: 'event-1', title: 'IG Meeting' },
      ]),
    );

    await renderInterestGroupDetail('ig-1', '/interest-groups/ig-1/past');

    expect(
      await screen.findByRole('link', { name: 'IG Meeting' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('button', { name: /Subscribe calendar/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Events are online by default/),
    ).not.toBeInTheDocument();
  });
});
