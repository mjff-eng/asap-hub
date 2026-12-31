import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import {
  createInterestGroupAlgoliaRecord,
  createInterestGroupListAlgoliaResponse,
} from '../../__fixtures__/algolia';
import { getInterestGroups } from '../api';
import InterestGroupDirectory from '../InterestGroupDirectory';

jest.mock('../api');

const mockGetInterestGroups = getInterestGroups as jest.MockedFunction<
  typeof getInterestGroups
>;

const renderInterestGroupDirectory = async (search = '') => {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{}}>
          <WhenReady>
            <MemoryRouter
              initialEntries={[`${gp2Routing.interestGroups({}).$}${search}`]}
            >
              <Routes>
                <Route
                  path={gp2Routing.interestGroups.template}
                  element={<InterestGroupDirectory />}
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

// The search is debounced, which leaves little of the default 1s on a slow machine.
const searchTimeout = { timeout: 10_000 };

beforeEach(jest.resetAllMocks);

it('renders the interest groups', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(2),
  );

  await renderInterestGroupDirectory();

  expect(
    screen.getByRole('link', { name: 'Interest Group 0' }),
  ).toHaveAttribute('href', '/interest-groups/interest-group-0');
  expect(
    screen.getByRole('link', { name: 'Interest Group 1' }),
  ).toHaveAttribute('href', '/interest-groups/interest-group-1');
});

it('renders the number of results', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(2),
  );

  await renderInterestGroupDirectory();

  expect(screen.getByText('2 results found')).toBeVisible();
});

it('links the leader name to the user detail page', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(1, {
      hits: [
        createInterestGroupAlgoliaRecord({
          leaders: [
            {
              userId: 'user-1',
              firstName: 'Ana',
              lastName: 'Souza',
              displayName: 'Ana Souza',
              role: 'Chair',
            },
          ],
        }),
      ],
    }),
  );

  await renderInterestGroupDirectory();

  expect(screen.getByRole('link', { name: /Ana Souza/ })).toHaveAttribute(
    'href',
    '/users/user-1',
  );
});

it('shows the inactive status', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(1, {
      hits: [createInterestGroupAlgoliaRecord({ active: false })],
    }),
  );

  await renderInterestGroupDirectory();

  expect(screen.getByText('Inactive', { ignore: 'label *' })).toBeVisible();
});

it('requests the current page and renders the pagination', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(10, { nbHits: 25 }),
  );

  await renderInterestGroupDirectory('?currentPage=1');

  expect(mockGetInterestGroups).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ currentPage: 1, pageSize: 10 }),
  );
  expect(screen.getByText('25 results found')).toBeVisible();
  expect(screen.getByRole('link', { name: /next page/i })).toHaveAttribute(
    'href',
    expect.stringContaining('currentPage=2'),
  );
});

it('renders the empty state when there are no interest groups', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(0),
  );

  await renderInterestGroupDirectory();

  expect(
    screen.getByRole('heading', { name: 'No interest groups available.' }),
  ).toBeVisible();
});

it('searches the interest groups and updates the number of results', async () => {
  mockGetInterestGroups.mockImplementation(async (_client, { searchQuery }) =>
    createInterestGroupListAlgoliaResponse(searchQuery ? 1 : 2),
  );
  await renderInterestGroupDirectory();

  await userEvent.type(screen.getByRole('searchbox'), 'gen');

  expect(
    await screen.findByText('1 result found', {}, searchTimeout),
  ).toBeVisible();
  expect(mockGetInterestGroups).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({ searchQuery: 'gen' }),
  );
  expect(screen.getByRole('searchbox')).toHaveValue('gen');
  expect(screen.getByRole('searchbox')).toHaveFocus();
});

it('filters the interest groups by status and updates the number of results', async () => {
  mockGetInterestGroups.mockImplementation(async (_client, { filters }) =>
    createInterestGroupListAlgoliaResponse(filters.has('Inactive') ? 1 : 2),
  );
  await renderInterestGroupDirectory();

  await userEvent.click(screen.getByRole('button', { name: /filter/i }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Inactive' }));

  expect(
    await screen.findByText('1 result found', {}, searchTimeout),
  ).toBeVisible();
  expect(mockGetInterestGroups).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({ filters: new Set(['Inactive']) }),
  );
  expect(screen.getByRole('checkbox', { name: 'Inactive' })).toBeChecked();
});

it('requests the search and status from the url', async () => {
  mockGetInterestGroups.mockResolvedValueOnce(
    createInterestGroupListAlgoliaResponse(1),
  );

  await renderInterestGroupDirectory('?searchQuery=risk&filter=Active');

  expect(mockGetInterestGroups).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({
      searchQuery: 'risk',
      filters: new Set(['Active']),
    }),
  );
});

it.each(['?searchQuery=risk', '?filter=Inactive'])(
  'renders the no results message and keeps the search bar for %s',
  async (search) => {
    mockGetInterestGroups.mockResolvedValueOnce(
      createInterestGroupListAlgoliaResponse(0),
    );

    await renderInterestGroupDirectory(search);

    expect(
      screen.getByRole('heading', { name: 'No results found' }),
    ).toBeVisible();
    expect(screen.getByText('0 results found')).toBeVisible();
    expect(screen.getByRole('searchbox')).toBeVisible();
  },
);

it('keeps the search bar on screen while a new search loads', async () => {
  mockGetInterestGroups.mockImplementation((_client, { searchQuery }) =>
    searchQuery
      ? new Promise(jest.fn())
      : Promise.resolve(createInterestGroupListAlgoliaResponse(1)),
  );
  await renderInterestGroupDirectory();

  await userEvent.type(screen.getByRole('searchbox'), 'risk');

  await waitFor(
    () => expect(screen.queryByText('1 result found')).not.toBeInTheDocument(),
    searchTimeout,
  );
  expect(screen.getByRole('searchbox')).toHaveValue('risk');
});

describe('after a search fails', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation();
    mockGetInterestGroups.mockImplementation(
      async (_client, { searchQuery }) => {
        if (searchQuery === 'risk') {
          throw new Error('Could not search');
        }
        return createInterestGroupListAlgoliaResponse(1);
      },
    );
  });

  it('runs a new search', async () => {
    await renderInterestGroupDirectory('?searchQuery=risk');
    expect(
      await screen.findByText(/Something went wrong/, {}, searchTimeout),
    ).toBeVisible();

    await userEvent.type(screen.getByRole('searchbox'), 'y');

    expect(
      await screen.findByText('1 result found', {}, searchTimeout),
    ).toBeVisible();
    expect(screen.queryByText(/Something went wrong/)).not.toBeInTheDocument();
  });

  it('runs the same search again', async () => {
    await renderInterestGroupDirectory('?searchQuery=risk');
    expect(
      await screen.findByText(/Something went wrong/, {}, searchTimeout),
    ).toBeVisible();

    await userEvent.type(screen.getByRole('searchbox'), 'y');
    expect(
      await screen.findByText('1 result found', {}, searchTimeout),
    ).toBeVisible();

    mockGetInterestGroups.mockResolvedValue(
      createInterestGroupListAlgoliaResponse(2),
    );
    await userEvent.type(screen.getByRole('searchbox'), '{Backspace}');

    expect(
      await screen.findByText('2 results found', {}, searchTimeout),
    ).toBeVisible();
  });
});
