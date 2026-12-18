import { disable, enable } from '@asap-hub/flags';
import { gp2 as gp2Model } from '@asap-hub/model';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router';
import UserAccountLinks from '../UserAccountLinks';

const workingGroup = (
  id: string,
  title: string,
  overrides: Partial<gp2Model.UserWorkingGroup> = {},
): gp2Model.UserWorkingGroup => ({
  id,
  title,
  role: 'Lead',
  members: [],
  ...overrides,
});

const project = (
  id: string,
  title: string,
  status: gp2Model.ProjectStatus = 'Active',
): gp2Model.UserProject => ({ id, title, status, members: [] });

const interestGroup = (
  id: string,
  title: string,
  overrides: Partial<gp2Model.UserInterestGroup> = {},
): gp2Model.UserInterestGroup => ({
  id,
  title,
  active: true,
  role: 'Chair',
  ...overrides,
});

const props: ComponentProps<typeof UserAccountLinks> = {
  userId: 'user-1',
  workingGroups: [],
  interestGroups: [],
  projects: [],
};

const renderLinks = (overrides: Partial<typeof props> = {}) =>
  render(
    <MemoryRouter>
      <UserAccountLinks {...props} {...overrides} />
    </MemoryRouter>,
  );

describe('UserAccountLinks', () => {
  beforeEach(() => {
    enable('GP2_INTEREST_GROUPS');
  });

  it('links to the user profile', () => {
    renderLinks();
    expect(screen.getByRole('link', { name: /my profile/i })).toHaveAttribute(
      'href',
      gp2Routing.users({}).user({ userId: 'user-1' }).$,
    );
  });

  it('renders no section when the user has no groups or projects', () => {
    renderLinks();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders the sections in order: working groups, interest groups, projects', () => {
    renderLinks({
      workingGroups: [workingGroup('wg-1', 'A Working Group')],
      interestGroups: [interestGroup('ig-1', 'An Interest Group')],
      projects: [project('p-1', 'A Project')],
    });
    expect(
      screen.getAllByRole('heading').map(({ textContent }) => textContent),
    ).toEqual(['My working groups', 'My interest groups', 'My projects']);
  });

  it('links each item without a prefix', () => {
    renderLinks({
      workingGroups: [workingGroup('wg-1', 'A Working Group')],
      interestGroups: [interestGroup('ig-1', 'An Interest Group')],
      projects: [project('p-1', 'A Project')],
    });
    expect(
      screen.getByRole('link', { name: /a working group$/i }),
    ).toHaveAttribute(
      'href',
      gp2Routing.workingGroups({}).workingGroup({ workingGroupId: 'wg-1' }).$,
    );
    expect(
      screen.getByRole('link', { name: /an interest group$/i }),
    ).toHaveAttribute(
      'href',
      gp2Routing.interestGroups({}).interestGroup({ interestGroupId: 'ig-1' })
        .$,
    );
    expect(screen.getByRole('link', { name: /a project$/i })).toHaveAttribute(
      'href',
      gp2Routing.projects({}).project({ projectId: 'p-1' }).$,
    );
  });

  it('only lists the working groups the user is still active in', () => {
    renderLinks({
      workingGroups: [
        workingGroup('wg-1', 'Current Group'),
        workingGroup('wg-2', 'Former Group', {
          inactiveSinceDate: '2026-01-01T00:00:00.000Z',
        }),
      ],
    });
    expect(screen.getByRole('link', { name: /current group/i })).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /former group/i }),
    ).not.toBeInTheDocument();
  });

  it('only lists active projects', () => {
    renderLinks({
      projects: [
        project('p-1', 'Active Project'),
        project('p-2', 'Paused Project', 'Paused'),
        project('p-3', 'Completed Project', 'Completed'),
      ],
    });
    expect(screen.getByRole('link', { name: /active project/i })).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /paused project/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /completed project/i }),
    ).not.toBeInTheDocument();
  });

  it('only lists the interest groups the user still leads', () => {
    renderLinks({
      interestGroups: [
        interestGroup('ig-1', 'Current Group'),
        interestGroup('ig-2', 'Inactive Group', { active: false }),
        interestGroup('ig-3', 'Former Leader Group', {
          inactiveSinceDate: '2026-01-01T00:00:00.000Z',
        }),
      ],
    });
    expect(screen.getByRole('link', { name: /current group/i })).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /inactive group/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /former leader group/i }),
    ).not.toBeInTheDocument();
  });

  it('hides the interest groups without the interest groups flag', () => {
    disable('GP2_INTEREST_GROUPS');
    renderLinks({
      interestGroups: [interestGroup('ig-1', 'An Interest Group')],
    });
    expect(
      screen.queryByRole('heading', { name: /my interest groups/i }),
    ).not.toBeInTheDocument();
  });
});
