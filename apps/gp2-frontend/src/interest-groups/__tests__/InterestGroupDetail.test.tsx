import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import { getInterestGroup } from '../api';
import InterestGroupDetail from '../InterestGroupDetail';

jest.mock('../api');

const mockGetInterestGroup = getInterestGroup as jest.MockedFunction<
  typeof getInterestGroup
>;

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
                  element={<InterestGroupDetail />}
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
  expect(screen.getByRole('heading', { name: 'Leaders (1)' })).toBeVisible();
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
