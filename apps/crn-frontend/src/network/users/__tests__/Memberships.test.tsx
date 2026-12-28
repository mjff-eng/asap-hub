import { Suspense } from 'react';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { StaticRouter } from 'react-router';
import {
  createInterestGroupResponse,
  createUserResponse,
} from '@asap-hub/fixtures';
import { UserResponse } from '@asap-hub/model';

import { Auth0Provider, WhenReady } from '../../../auth/test-utils';
import Memberships from '../Memberships';
import { getUserInterestGroups } from '../interest-groups/api';

jest.mock('../interest-groups/api');

const mockGetUserInterestGroups = getUserInterestGroups as jest.MockedFunction<
  typeof getUserInterestGroups
>;

const renderMemberships = async (user: UserResponse) => {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{ id: user.id }}>
          <WhenReady>
            <StaticRouter location="/">
              <Memberships user={user} />
            </StaticRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );
  return screen.findByRole('region', { name: 'Interest Groups' });
};

beforeEach(() => {
  mockGetUserInterestGroups.mockResolvedValue({ total: 0, items: [] });
});

it('renders every membership card', async () => {
  await renderMemberships(createUserResponse());

  expect(
    screen
      .getAllByRole('region')
      .map((region) => region.getAttribute('aria-label')),
  ).toEqual(['Projects', 'Teams', 'Labs', 'Interest Groups', 'Working Groups']);
  expect(
    within(screen.getByRole('region', { name: 'Labs' })).getByText(
      'No current labs.',
    ),
  ).toBeVisible();
});

it("renders the user's projects, teams and working groups", async () => {
  const user: UserResponse = {
    ...createUserResponse(),
    projects: [
      {
        id: 'p1',
        title: 'Genetics of PD',
        projectType: 'Discovery Project',
        status: 'Active',
      },
    ],
    teams: [{ id: 't1', displayName: 'Alpha', role: 'Project Manager' }],
    workingGroups: [
      { id: 'wg1', name: 'Data Sharing', role: 'Chair', active: true },
    ],
    labMemberships: [
      { id: 'l1', name: 'Mars Lab' },
      {
        id: 'l2',
        name: 'Chen Lab',
        inactiveSinceDate: '2023-02-15T12:00:00.000Z',
      },
    ],
  };
  await renderMemberships(user);

  const card = (name: string) => within(screen.getByRole('region', { name }));
  expect(card('Projects').getAllByText('Genetics of PD')[0]).toBeVisible();
  expect(card('Teams').getAllByText('Alpha')[0]).toBeVisible();
  expect(card('Teams').getAllByText('Project Manager')[0]).toBeVisible();
  expect(card('Working Groups').getAllByText('Data Sharing')[0]).toBeVisible();
  expect(card('Labs').getAllByText('Mars Lab')[0]).toBeVisible();
  expect(card('Labs').getByText('Current (1)')).toBeVisible();
  expect(card('Labs').getByText('Former (1)')).toBeVisible();
});

it('renders the interest groups fetched for the user', async () => {
  mockGetUserInterestGroups.mockResolvedValue({
    total: 1,
    items: [{ ...createInterestGroupResponse(), name: 'Neuro Circuits' }],
  });
  const interestGroups = await renderMemberships(createUserResponse());

  expect(
    within(interestGroups).getAllByText('Neuro Circuits')[0],
  ).toBeVisible();
  expect(within(interestGroups).getByText('Active (1)')).toBeVisible();
});

it('opens the former and past tabs for an alumni user', async () => {
  await renderMemberships({
    ...createUserResponse(),
    alumniSinceDate: '2024-01-01T00:00:00.000Z',
    teams: [{ id: 't1', displayName: 'Alpha', role: 'Trainee' }],
  });

  expect(
    within(screen.getByRole('region', { name: 'Teams' })).getByText(
      'Former (1)',
    ),
  ).toBeVisible();
});
