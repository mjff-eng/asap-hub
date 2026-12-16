import { disable, enable } from '@asap-hub/flags';
import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { StaticRouter } from 'react-router';
import { Auth0Provider, WhenReady } from '../auth/test-utils';
import Dashboard from '../dashboard/Dashboard';
import { getInterestGroups } from '../interest-groups/api';
import OnboardedApp from '../OnboardedApp';
import { getUser } from '../users/api';
import { createInterestGroupListAlgoliaResponse } from '../__fixtures__/algolia';

// We're not actually interested in testing what's rendered since it's all
// declarative routes at this level - get any backend requests out of the way
// so that it just easily renders
jest.mock('../dashboard/Dashboard', () => jest.fn());
jest.mock('../users/api');
jest.mock('../interest-groups/api');
const MockDashboard = Dashboard as jest.MockedFunction<typeof Dashboard>;
const mockGetUser = getUser as jest.MockedFunction<typeof getUser>;
const mockGetInterestGroups = getInterestGroups as jest.MockedFunction<
  typeof getInterestGroups
>;
beforeEach(jest.resetAllMocks);
beforeEach(() => {
  MockDashboard.mockImplementation(() => null);
});
const renderAuthenticatedApp = async (location = '/') => {
  const id = '42';
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{ id }}>
          <WhenReady>
            <StaticRouter location={location}>
              <OnboardedApp />
            </StaticRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );

  await waitFor(() =>
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument(),
  );
};
it('displays the onboarded page', async () => {
  const user = gp2Fixtures.createUserResponse();
  mockGetUser.mockResolvedValueOnce(user);
  await renderAuthenticatedApp();
  expect(screen.getByRole('banner')).toBeVisible();
});

it('handles empty projects', async () => {
  const user = gp2Fixtures.createUserResponse({
    projects: undefined,
  });
  mockGetUser.mockResolvedValueOnce(user);
  await renderAuthenticatedApp();
  expect(screen.getByRole('banner')).toBeVisible();
});
it('handles empty working groups', async () => {
  const user = gp2Fixtures.createUserResponse({
    workingGroups: undefined,
  });
  mockGetUser.mockResolvedValueOnce(user);
  await renderAuthenticatedApp();
  expect(screen.getByRole('banner')).toBeVisible();
});

it('handles empty user', async () => {
  mockGetUser.mockResolvedValueOnce(undefined);
  await renderAuthenticatedApp();
  expect(screen.getByRole('banner')).toBeVisible();
});

describe('interest groups', () => {
  beforeEach(() => {
    mockGetUser.mockResolvedValueOnce(gp2Fixtures.createUserResponse());
  });

  it('renders the interest groups page when the flag is on', async () => {
    mockGetInterestGroups.mockResolvedValueOnce(
      createInterestGroupListAlgoliaResponse(0),
    );
    enable('GP2_INTEREST_GROUPS');
    await renderAuthenticatedApp('/interest-groups');

    expect(
      await screen.findByRole('heading', { name: 'Interest Groups' }),
    ).toBeVisible();
  });

  it('does not render the interest groups page when the flag is off', async () => {
    disable('GP2_INTEREST_GROUPS');
    await renderAuthenticatedApp('/interest-groups');

    expect(
      await screen.findByText(/can’t seem to find that page/i),
    ).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: 'Interest Groups' }),
    ).not.toBeInTheDocument();
  });
});
