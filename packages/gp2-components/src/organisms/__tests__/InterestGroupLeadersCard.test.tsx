import { gp2 as gp2Model } from '@asap-hub/model';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InterestGroupLeadersCard from '../InterestGroupLeadersCard';

const createLeader = (
  index: number,
  overrides: Partial<gp2Model.InterestGroupLeader> = {},
): gp2Model.InterestGroupLeader => ({
  userId: `user-${index}`,
  firstName: 'Leader',
  lastName: `${index}`,
  displayName: `Leader ${index}`,
  role: 'Chair',
  ...overrides,
});

const createLeaders = (count: number) =>
  Array.from({ length: count }, (_, index) => createLeader(index + 1));

const getTab = (name: RegExp) => screen.getByRole('button', { name });

describe('InterestGroupLeadersCard', () => {
  it('renders the title with the number of leaders', () => {
    render(<InterestGroupLeadersCard leaders={createLeaders(3)} active />);

    expect(screen.getByRole('heading', { name: 'Leaders (3)' })).toBeVisible();
  });

  it('splits the leaders into active and past tabs', () => {
    render(
      <InterestGroupLeadersCard
        leaders={[
          createLeader(1),
          createLeader(2, { inactiveSinceDate: '2025-01-01T00:00:00.000Z' }),
        ]}
        active
      />,
    );

    expect(getTab(/active \(1\)/i)).toBeVisible();
    expect(getTab(/past \(1\)/i)).toBeVisible();
    expect(screen.getByText('Leader 1')).toBeVisible();
    expect(screen.queryByText('Leader 2')).not.toBeInTheDocument();
  });

  it('shows the past leaders when the past tab is selected', async () => {
    render(
      <InterestGroupLeadersCard
        leaders={[
          createLeader(1),
          createLeader(2, { inactiveSinceDate: '2025-01-01T00:00:00.000Z' }),
        ]}
        active
      />,
    );

    await userEvent.click(getTab(/past/i));

    expect(screen.getByText('Leader 2')).toBeVisible();
    expect(screen.queryByText('Leader 1')).not.toBeInTheDocument();
  });

  it('renders the role and a link to the leader profile', () => {
    render(
      <InterestGroupLeadersCard
        leaders={[createLeader(1, { role: 'Project Manager' })]}
        active
      />,
    );

    expect(screen.getByText('Project Manager')).toBeVisible();
    expect(
      screen
        .getAllByRole('link')
        .every((link) => link.getAttribute('href') === '/users/user-1'),
    ).toBe(true);
  });

  it('moves every leader to the past tab when the group is inactive', () => {
    render(
      <InterestGroupLeadersCard leaders={createLeaders(2)} active={false} />,
    );

    expect(getTab(/active \(0\)/i)).toBeVisible();
    expect(getTab(/past \(2\)/i)).toBeVisible();
    expect(screen.getByText('Leader 1')).toBeVisible();
    expect(screen.getByText('Leader 2')).toBeVisible();
  });

  it('renders the empty state when there are no active leaders', () => {
    render(<InterestGroupLeadersCard leaders={[]} active />);

    expect(screen.getByText('No active leaders.')).toBeVisible();
  });

  it('renders the empty state when there are no past leaders', async () => {
    render(<InterestGroupLeadersCard leaders={createLeaders(1)} active />);

    await userEvent.click(getTab(/past/i));

    expect(screen.getByText('No past leaders.')).toBeVisible();
  });

  it('does not render view more with eight leaders', () => {
    render(<InterestGroupLeadersCard leaders={createLeaders(8)} active />);

    expect(
      screen.queryByRole('button', { name: /view/i }),
    ).not.toBeInTheDocument();
  });

  it('shows eight leaders and toggles the rest with view more', async () => {
    render(<InterestGroupLeadersCard leaders={createLeaders(10)} active />);

    expect(screen.getByText('Leader 8')).toBeVisible();
    expect(screen.queryByText('Leader 9')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'View 2 More' }));
    expect(screen.getByText('Leader 9')).toBeVisible();
    expect(screen.getByText('Leader 10')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'View Less' }));
    expect(screen.queryByText('Leader 9')).not.toBeInTheDocument();
  });
});
