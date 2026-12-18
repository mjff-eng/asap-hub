import { render, screen, within } from '@testing-library/react';

import UserProfileMemberships from '../UserProfileMemberships';

const props = {
  id: 'u42',
  projects: [],
  teams: [],
  workingGroups: [],
};

it('renders the membership cards in order with the interest groups card slot', () => {
  render(
    <UserProfileMemberships
      {...props}
      interestGroupsCard={<section aria-label="Interest Groups">IG</section>}
    />,
  );
  expect(
    screen
      .getAllByRole('region')
      .map((region) => region.getAttribute('aria-label')),
  ).toEqual(['Projects', 'Teams', 'Labs', 'Interest Groups', 'Working Groups']);
});

it('renders the empty labs card when the user has no lab memberships', () => {
  render(<UserProfileMemberships {...props} />);
  expect(screen.getByText('No current labs.')).toBeVisible();
});

it('splits the lab memberships into current and former', () => {
  render(
    <UserProfileMemberships
      {...props}
      labMemberships={[
        { id: 'l1', name: 'Mars Lab', labPrincipalInvestigatorId: 'u42' },
        {
          id: 'l2',
          name: 'Chen Lab',
          inactiveSinceDate: '2023-02-15T12:00:00.000Z',
        },
      ]}
    />,
  );
  const labs = within(screen.getByRole('region', { name: 'Labs' }));
  expect(labs.getByText('Current (1)')).toBeVisible();
  expect(labs.getByText('Former (1)')).toBeVisible();
  expect(labs.getAllByText('Mars Lab')[0]).toBeVisible();
  expect(labs.getAllByText('Lead PI of this lab')[0]).toBeVisible();
});

it('opens the former and past tabs for an alumni user', () => {
  render(
    <UserProfileMemberships
      {...props}
      alumniSinceDate="2024-01-01T00:00:00.000Z"
      labMemberships={[{ id: 'l1', name: 'Mars Lab' }]}
      teams={[{ id: 't1', displayName: 'Alpha', role: 'Trainee' }]}
      workingGroups={[
        { id: 'wg1', name: 'Data', role: 'Member', active: true },
      ]}
    />,
  );
  expect(screen.getAllByText('Former (1)')).toHaveLength(2);
  expect(screen.getByText('Past (1)')).toBeInTheDocument();
  expect(screen.getAllByText('Alpha')).toHaveLength(2);
  expect(screen.getAllByText('Data')).toHaveLength(2);
});
