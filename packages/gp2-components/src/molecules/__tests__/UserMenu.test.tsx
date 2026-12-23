import { disable, enable, reset } from '@asap-hub/flags';
import { fireEvent, render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router';
import { gp2 as gp2Routing, logout, staticPages } from '@asap-hub/routing';
import userEvent from '@testing-library/user-event';
import UserMenu from '../UserMenu';

const {
  users: usersRoute,
  projects: projectsRoute,
  workingGroups: workingGroupsRoute,
  interestGroups: interestGroupsRoute,
} = gp2Routing;

const props: ComponentProps<typeof UserMenu> = {
  userId: '1',
  projects: [],
  workingGroups: [],
  closeUserMenu: jest.fn(),
};

afterEach(() => {
  reset();
});

describe('UserMenu without the interest groups flag', () => {
  beforeEach(() => {
    disable('GP2_INTEREST_GROUPS');
  });

  it('renders the navigation items', () => {
    render(
      <MemoryRouter>
        <UserMenu {...props} />
      </MemoryRouter>,
    );
    const profileLink = screen.getByRole('link', { name: /my profile/i });
    expect(profileLink).toBeVisible();
    expect(profileLink).toHaveAttribute(
      'href',
      usersRoute({}).user({ userId: '1' }).$,
    );
    const logoutLink = screen.getByRole('link', { name: /log out/i });
    expect(logoutLink).toBeVisible();
    expect(logoutLink).toHaveAttribute('href', logout({}).$);
  });

  it('keeps the previous log out icon', () => {
    render(
      <MemoryRouter>
        <UserMenu {...props} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: /log out/i }).querySelector('polyline'),
    ).not.toBeNull();
  });

  it('verifies the my profile button is clickable', async () => {
    const closeUserMenu = jest.fn();
    render(
      <MemoryRouter>
        <UserMenu {...props} closeUserMenu={closeUserMenu} />
      </MemoryRouter>,
    );
    const profileLink = screen.getByRole('link', { name: /my profile/i });
    await userEvent.click(profileLink);
    expect(closeUserMenu).toHaveBeenCalledWith(false);
  });

  it('renders the projects', () => {
    const projects: (typeof props)['projects'] = [
      {
        id: '11',
        title: 'the first project title',
        status: 'Active',
        members: [],
      },
      {
        id: '23',
        title: 'the second project title',
        status: 'Active',
        members: [],
      },
    ];
    render(
      <MemoryRouter>
        <UserMenu {...props} projects={projects} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: /the first project title/i }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: /the second project title/i }),
    ).toBeVisible();
  });

  it('links to the project details', async () => {
    const closeUserMenu = jest.fn();
    const projects: (typeof props)['projects'] = [
      {
        id: '11',
        title: 'the first project title',
        status: 'Active',
        members: [],
      },
    ];
    render(
      <MemoryRouter>
        <UserMenu
          {...props}
          projects={projects}
          closeUserMenu={closeUserMenu}
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: /the first project title/i }),
    ).toHaveAttribute(
      'href',
      projectsRoute({}).project({ projectId: projects[0]!.id }).$,
    );

    await userEvent.click(
      screen.getByRole('link', { name: /the first project title/i }),
    );

    expect(closeUserMenu).toHaveBeenCalledWith(false);
  });

  it('renders only active projects', () => {
    const projects: (typeof props)['projects'] = [
      {
        id: '11',
        title: 'the first project title',
        status: 'Active',
        members: [],
      },
      {
        id: '23',
        title: 'the second project title',
        status: 'Paused',
        members: [],
      },
      {
        id: '27',
        title: 'the third project title',
        status: 'Completed',
        members: [],
      },
    ];
    render(
      <MemoryRouter>
        <UserMenu {...props} projects={projects} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: /the first project title/i }),
    ).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /the second project title/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /the third project title/i }),
    ).not.toBeInTheDocument();
  });

  it('renders the working groups', () => {
    const workingGroups: (typeof props)['workingGroups'] = [
      {
        id: '11',
        title: 'the first wg title',
        members: [],
        role: 'Co-lead',
      },
      {
        id: '23',
        title: 'the second wg title',
        members: [],
        role: 'Co-lead',
      },
    ];
    render(
      <MemoryRouter>
        <UserMenu {...props} workingGroups={workingGroups} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: /the first wg title/i }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: /the second wg title/i }),
    ).toBeVisible();
  });

  it('links to the working group detail page', async () => {
    const closeUserMenu = jest.fn();
    const workingGroups: (typeof props)['workingGroups'] = [
      {
        id: '11',
        title: 'the first wg title',
        members: [],
        role: 'Co-lead',
      },
    ];
    render(
      <MemoryRouter>
        <UserMenu
          {...props}
          workingGroups={workingGroups}
          closeUserMenu={closeUserMenu}
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: /the first wg title/i }),
    ).toHaveAttribute(
      'href',
      workingGroupsRoute({}).workingGroup({
        workingGroupId: workingGroups[0]!.id,
      }).$,
    );

    await userEvent.click(
      screen.getByRole('link', { name: /the first wg title/i }),
    );

    expect(closeUserMenu).toHaveBeenCalledWith(false);
  });

  it('closes when the user clicks outside the User Menu', () => {
    const closeUserMenu = jest.fn();
    render(
      <MemoryRouter>
        <h1>Title</h1>
        <UserMenu {...props} closeUserMenu={closeUserMenu} />{' '}
      </MemoryRouter>,
    );
    fireEvent.mouseDown(screen.getByRole('heading'));
    expect(closeUserMenu).toHaveBeenCalledWith(false);
  });

  it('renders the bottom links', () => {
    render(
      <MemoryRouter>
        <UserMenu {...props} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/terms/i)).toBeVisible();
    expect(screen.getByText(/privacy/i)).toBeVisible();
  });
});

describe('UserMenu with the interest groups flag', () => {
  beforeEach(() => {
    enable('GP2_INTEREST_GROUPS');
  });

  const renderMenu = (overrides: Partial<typeof props> = {}) =>
    render(
      <MemoryRouter>
        <UserMenu {...props} {...overrides} />
      </MemoryRouter>,
    );

  it('lists the links in the order of the design', () => {
    renderMenu({
      workingGroups: [
        { id: 'wg-1', title: 'A working group', members: [], role: 'Lead' },
      ],
      interestGroups: [
        { id: 'ig-1', title: 'An interest group', active: true, role: 'Chair' },
      ],
      projects: [
        { id: 'p-1', title: 'A project', status: 'Active', members: [] },
      ],
    });

    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href')),
    ).toEqual([
      usersRoute({}).user({ userId: '1' }).$,
      workingGroupsRoute({}).workingGroup({ workingGroupId: 'wg-1' }).$,
      interestGroupsRoute({}).interestGroup({ interestGroupId: 'ig-1' }).$,
      projectsRoute({}).project({ projectId: 'p-1' }).$,
      staticPages({}).terms({}).$,
      staticPages({}).privacyPolicy({}).$,
      logout({}).$,
    ]);
  });

  it('shows the section titles without the old prefixes', () => {
    renderMenu({
      workingGroups: [
        { id: 'wg-1', title: 'A working group', members: [], role: 'Lead' },
      ],
      projects: [
        { id: 'p-1', title: 'A project', status: 'Active', members: [] },
      ],
    });

    expect(screen.getByText('My working groups')).toBeVisible();
    expect(screen.getByText('My projects')).toBeVisible();
    expect(screen.queryByText(/my working group:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/my project:/i)).not.toBeInTheDocument();
  });

  it('renders the terms, privacy and sign out links', () => {
    renderMenu();

    expect(screen.getByRole('link', { name: /terms of use$/i })).toBeVisible();
    expect(
      screen.getByRole('link', { name: /privacy notice$/i }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /sign out$/i })).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /log out$/i }),
    ).not.toBeInTheDocument();
  });

  it('draws the sign out icon of the design', () => {
    renderMenu();

    const signOut = screen.getByRole('link', { name: /sign out$/i });
    expect(signOut.querySelector('title')).toHaveTextContent('Sign out');
    expect(signOut.querySelector('polyline')).toBeNull();
  });

  it('closes when the user follows a link', async () => {
    const closeUserMenu = jest.fn();
    renderMenu({ closeUserMenu });

    await userEvent.click(screen.getByRole('link', { name: /my profile$/i }));

    expect(closeUserMenu).toHaveBeenCalledWith(false);
  });
});
