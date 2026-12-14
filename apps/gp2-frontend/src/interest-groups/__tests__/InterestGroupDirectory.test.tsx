import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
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

  expect(screen.getByText('Inactive')).toBeVisible();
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
