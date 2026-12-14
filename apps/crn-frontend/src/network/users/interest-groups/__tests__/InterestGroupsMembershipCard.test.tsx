import { ReactNode, Suspense } from 'react';
import { render } from '@testing-library/react';
import { createListInterestGroupResponse } from '@asap-hub/fixtures';
import { createTestQueryClient, ErrorBoundary } from '@asap-hub/frontend-utils';

import { StaticRouter } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { mockConsoleError } from '@asap-hub/dom-test-utils';

import { Auth0Provider, WhenReady } from '../../../../auth/test-utils';
import InterestGroupsMembershipCard from '../InterestGroupsMembershipCard';
import { getUserInterestGroups } from '../api';

jest.mock('../api');
const mockGetUserInterestGroups = getUserInterestGroups as jest.MockedFunction<
  typeof getUserInterestGroups
>;

mockConsoleError();

const userId = 'u42';

const renderWithWrapper = (children: ReactNode): ReturnType<typeof render> =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{ id: '42' }}>
          <WhenReady>
            <StaticRouter location="/">{children}</StaticRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );

it('renders the interest groups of the user', async () => {
  const interestGroups = createListInterestGroupResponse(1);
  mockGetUserInterestGroups.mockResolvedValue(interestGroups);
  const { findAllByText } = renderWithWrapper(
    <InterestGroupsMembershipCard user={{ id: userId }} />,
  );

  expect(
    (await findAllByText(interestGroups.items[0]!.name)).length,
  ).toBeGreaterThan(0);
});

it('throws if the user does not exist', async () => {
  mockGetUserInterestGroups.mockResolvedValue(undefined);
  const { findByText } = renderWithWrapper(
    <ErrorBoundary>
      <InterestGroupsMembershipCard user={{ id: userId }} />
    </ErrorBoundary>,
  );

  expect(await findByText(/failed.+user.+exist/i)).toBeVisible();
});
