import { gp2 } from '@asap-hub/model';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import UserInterestGroups from '../UserInterestGroups';

type InterestGroup = gp2.UserResponse['interestGroups'][number];

const interestGroup = (
  index: number,
  overrides: Partial<InterestGroup> = {},
): InterestGroup => ({
  id: `ig-${index}`,
  title: `Interest Group ${index}`,
  active: true,
  role: 'Chair',
  ...overrides,
});

const table = () => screen.getByTestId('interest-groups-membership-table');
const rows = () => within(table()).getAllByRole('row').slice(1);

it('renders the title and description', () => {
  render(<UserInterestGroups interestGroups={[]} />);

  expect(
    screen.getByRole('heading', { name: 'Interest Groups' }),
  ).toBeVisible();
  expect(
    screen.getByText(/Interest groups allow teams to share findings/),
  ).toBeVisible();
});

it('renders the empty states when the user is not part of any interest group', async () => {
  render(<UserInterestGroups interestGroups={[]} />);

  expect(screen.getByRole('button', { name: 'Active (0)' })).toBeVisible();
  expect(screen.getByText('No active memberships.')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Past (0)' }));
  expect(screen.getByText('No past memberships.')).toBeVisible();
});

it('lists the interest groups the user actively leads with their role under active', () => {
  render(
    <UserInterestGroups
      interestGroups={[
        interestGroup(0, { role: 'Chair' }),
        interestGroup(1, { role: 'Project Manager' }),
      ]}
    />,
  );

  expect(screen.getByRole('button', { name: 'Active (2)' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Past (0)' })).toBeVisible();
  expect(rows()[0]).toHaveTextContent('Interest Group 0');
  expect(rows()[0]).toHaveTextContent('Chair');
  expect(rows()[1]).toHaveTextContent('Interest Group 1');
  expect(rows()[1]).toHaveTextContent('Project Manager');
});

it('lists interest groups the user no longer leads and inactive interest groups under past', async () => {
  render(
    <UserInterestGroups
      interestGroups={[
        interestGroup(0),
        interestGroup(1, {
          role: 'Project Manager',
          inactiveSinceDate: '2024-01-01T00:00:00.000Z',
        }),
        interestGroup(2, { active: false }),
      ]}
    />,
  );

  expect(screen.getByRole('button', { name: 'Active (1)' })).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Past (2)' }));

  expect(rows()).toHaveLength(2);
  expect(rows()[0]).toHaveTextContent('Interest Group 1');
  expect(rows()[0]).toHaveTextContent('Project Manager');
  expect(rows()[1]).toHaveTextContent('Interest Group 2');
});

it('renders the interest group name as plain text', () => {
  render(<UserInterestGroups interestGroups={[interestGroup(0)]} />);

  expect(within(table()).getByText('Interest Group 0')).toBeVisible();
  expect(within(table()).queryByRole('link')).not.toBeInTheDocument();
});
