import { ComponentProps } from 'react';
import { StaticRouter } from 'react-router';

import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createUserResponse } from '@asap-hub/fixtures';
import { UserProfileContext } from '@asap-hub/react-context';
import { dashboard, network } from '@asap-hub/routing';

import UserProfileHeaderNew from '../UserProfileHeaderNew';

const boilerplateProps: ComponentProps<typeof UserProfileHeaderNew> = {
  ...createUserResponse(),
  firstName: 'John',
  role: 'Grantee',
  sharedOutputsCount: 0,
};

const renderHeader = (
  props: Partial<ComponentProps<typeof UserProfileHeaderNew>> = {},
  { isOwnProfile = false, location = '/' } = {},
) =>
  render(
    <StaticRouter location={location}>
      <UserProfileContext.Provider value={{ isOwnProfile }}>
        <UserProfileHeaderNew {...boilerplateProps} {...props} />
      </UserProfileContext.Provider>
    </StaticRouter>,
  );

it('renders the name as the top-level heading', () => {
  renderHeader({ fullDisplayName: 'John Doe' });
  expect(screen.getByRole('heading')).toHaveTextContent('John Doe');
  expect(screen.getByRole('heading').tagName).toBe('H1');
});

it('renders the location with the map pin icon', () => {
  renderHeader({
    city: 'Toronto',
    stateOrProvince: 'Ontario',
    country: 'Canada',
  });
  expect(screen.getByText('Toronto, Ontario, Canada')).toBeVisible();
  expect(screen.getByTitle('Map Pin')).toBeInTheDocument();
});

it('renders breadcrumbs to the people list', () => {
  renderHeader({ fullDisplayName: 'Phillip Mars' });
  const breadcrumbs = within(
    screen.getByRole('navigation', { name: 'breadcrumbs' }),
  );
  expect(breadcrumbs.getByRole('link', { name: 'Home' })).toHaveAttribute(
    'href',
    dashboard({}).$,
  );
  expect(breadcrumbs.getByRole('link', { name: 'People' })).toHaveAttribute(
    'href',
    network({}).users({}).$,
  );
  expect(breadcrumbs.getByText('Phillip Mars')).toBeVisible();
});

describe('contact', () => {
  it('links the contact button to the email with the first name', () => {
    renderHeader({ email: 'me@example.com', contactEmail: undefined });
    expect(screen.getByRole('link', { name: /contact john/i })).toHaveAttribute(
      'href',
      'mailto:me@example.com',
    );
  });

  it('prefers an explicit contact email address', () => {
    renderHeader({ contactEmail: 'contact@example.com' });
    expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute(
      'href',
      'mailto:contact@example.com',
    );
  });

  it('copies the contact email to the clipboard', async () => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn() } });
    renderHeader({
      email: 'me@example.com',
      contactEmail: 'contact@example.com',
    });
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      'contact@example.com',
    );
  });

  it('copies the email when there is no contact email', async () => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn() } });
    renderHeader({ email: 'me@example.com', contactEmail: undefined });
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      'me@example.com',
    );
  });
});

describe('edit buttons', () => {
  it('are not rendered by default', () => {
    renderHeader();
    expect(
      screen.queryByRole('link', { name: /edit/i }),
    ).not.toBeInTheDocument();
  });

  it('render the edit profile link', () => {
    renderHeader({ editPersonalInfoHref: '/edit-personal-info' });
    expect(screen.getByRole('link', { name: /edit profile/i })).toHaveAttribute(
      'href',
      '/edit-personal-info',
    );
  });

  it('render the edit contact link', () => {
    renderHeader({ editContactInfoHref: '/edit-contact-info' });
    expect(screen.getByRole('link', { name: /edit contact/i })).toHaveAttribute(
      'href',
      '/edit-contact-info',
    );
  });
});

describe('avatar', () => {
  it('lets the user upload an avatar', () => {
    const onImageSelect = jest.fn();
    const testFile = new File(['foo'], 'foo.png', { type: 'image/png' });
    renderHeader({ onImageSelect });
    fireEvent.change(screen.getByLabelText(/upload.+avatar/i), {
      target: { files: [testFile] },
    });
    expect(onImageSelect).toHaveBeenCalledWith(testFile);
  });

  it('shows the latest award badge linking to the badges section', () => {
    renderHeader({
      id: 'u1',
      teams: [
        {
          id: 'team-1',
          displayName: 'Team 1',
          role: 'Project Manager',
          awards: [
            {
              name: 'Open Science Champion',
              date: '2023-01-01',
              iconUrl: 'old',
            },
            {
              name: 'Open Science Champion',
              date: '2024-01-01',
              iconUrl: 'new',
            },
          ],
        },
      ],
    });
    const badgeLink = screen.getByRole('link', {
      name: /open science champion badge/i,
    });
    expect(badgeLink).toHaveAttribute(
      'href',
      `${network({}).users({}).user({ userId: 'u1' }).overview({}).$}#badges`,
    );
    expect(badgeLink.querySelector('img')).toHaveAttribute('src', 'new');
  });
});

it('shows placeholder text for degree on own profile when omitted', () => {
  const { rerender } = renderHeader({ degree: undefined });
  expect(screen.queryByText(/degree/i)).toBeNull();
  rerender(
    <StaticRouter location="/">
      <UserProfileContext.Provider value={{ isOwnProfile: true }}>
        <UserProfileHeaderNew {...boilerplateProps} degree={undefined} />
      </UserProfileContext.Provider>
    </StaticRouter>,
  );
  expect(screen.getByText(/degree/i)).toBeVisible();
});

it('shows the degree after the name', () => {
  renderHeader({ degree: 'PhD' });
  expect(screen.getByText(/, PhD/)).toBeVisible();
});

describe('external profiles', () => {
  it('renders the external profiles row when the user has links', () => {
    renderHeader({ social: { github: 'octocat' } });
    expect(screen.getByText('External profiles:')).toBeVisible();
    expect(
      within(screen.getByRole('list', { name: 'External profiles' })).getByRole(
        'link',
      ),
    ).toHaveAttribute('href', 'https://github.com/octocat');
  });

  it('renders no external profiles row without links', () => {
    renderHeader({ social: {} });
    expect(screen.queryByText('External profiles:')).not.toBeInTheDocument();
  });
});

it('shows lab information if the user is in a lab', () => {
  const { container } = renderHeader({
    labs: [
      { name: 'Brighton', id: '1' },
      { name: 'Liverpool', id: '2' },
    ],
  });
  expect(container).toHaveTextContent('Brighton Lab and Liverpool Lab');
});

describe('tabs', () => {
  it('renders the tabs with counts', () => {
    renderHeader({
      sharedOutputsCount: 5,
      upcomingEventsCount: 1,
      pastEventsCount: 2,
    });
    expect(
      within(screen.getByRole('navigation', { name: 'tabs' }))
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual([
      'Overview',
      'Memberships',
      'Outputs (5)',
      'Upcoming Events (1)',
      'Past Events (2)',
    ]);
  });

  it('points overview and memberships at their routes', () => {
    renderHeader({ id: 'u1' });
    const tabRoutes = network({}).users({}).user({ userId: 'u1' });
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      tabRoutes.overview({}).$,
    );
    expect(screen.getByRole('link', { name: 'Memberships' })).toHaveAttribute(
      'href',
      tabRoutes.memberships({}).$,
    );
  });
});

describe('alumni', () => {
  const alumniProps = {
    alumniSinceDate: new Date('2022-09-12T12:00:00').toISOString(),
    lastModifiedDate: new Date('2021-09-01T12:00:00').toISOString(),
    editContactInfoHref: '/edit-contact-info',
    social: { github: 'octocat' },
  };

  it('shows the alumni tag', () => {
    renderHeader(alumniProps);
    expect(screen.getByText('Alumni')).toBeVisible();
  });

  it('lists former roles without the alumni badge', () => {
    renderHeader({
      ...alumniProps,
      teams: [
        { id: 't1', role: 'Lead PI (Core Leadership)', displayName: 'A' },
      ],
    });
    const heading = screen.getByText('Former roles');
    expect(heading).toBeVisible();
    expect(heading.parentElement?.querySelector('svg')).toBeNull();
  });

  it('shows the alumni toast', () => {
    renderHeader({ ...alumniProps, alumniLocation: 'Some University' });
    expect(
      screen.getByText(
        /Records indicate the individual transitioned to alumni/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/final affiliation noted at/)).toBeInTheDocument();
    expect(screen.getByText(/1st September 2021/)).toBeInTheDocument();
    expect(screen.getByTitle('Alert circle')).toBeInTheDocument();
  });

  it('prefers alumniLastUpdated over lastModifiedDate in the toast', () => {
    renderHeader({
      ...alumniProps,
      alumniLastUpdated: new Date('2023-03-15T12:00:00').toISOString(),
    });
    expect(screen.getByText(/15th March 2023/)).toBeInTheDocument();
    expect(screen.queryByText(/1st September 2021/)).not.toBeInTheDocument();
  });

  it('hides contact, external profiles and the upcoming events tab', () => {
    renderHeader(alumniProps);
    expect(
      screen.queryByRole('link', { name: /contact/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Copy' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /edit contact/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('External profiles:')).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('navigation', { name: 'tabs' }))
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Overview', 'Memberships', 'Outputs (0)', 'Past Events']);
  });
});

describe('CNS Quest profile', () => {
  const getTabs = () =>
    within(screen.getByRole('navigation', { name: 'tabs' }))
      .getAllByRole('listitem')
      .map(({ textContent }) => textContent);

  it('renders the job title and CNS Quest instead of the affiliations', () => {
    renderHeader({
      aboutGroup: 'cnsQuest',
      jobTitle: 'Director',
      institution: 'Some Institution',
      labs: [{ id: 'lab-1', name: 'Brighton' }],
      teams: [{ id: 't1', role: 'Project Manager', displayName: 'Alpha' }],
    });

    expect(screen.getByText('Director, CNS Quest')).toBeVisible();
    expect(screen.queryByText(/Some Institution/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Brighton Lab/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Team Alpha/)).not.toBeInTheDocument();
  });

  it('renders only CNS Quest when there is no job title', () => {
    renderHeader({ aboutGroup: 'cnsQuest', jobTitle: undefined });

    expect(screen.getByText('CNS Quest')).toBeVisible();
  });

  it('renders only the overview tab when the user has no events', () => {
    renderHeader({
      aboutGroup: 'cnsQuest',
      sharedOutputsCount: 5,
      upcomingEventsCount: 0,
      pastEventsCount: 0,
    });

    expect(getTabs()).toStrictEqual(['Overview']);
  });

  it('renders only the overview tab when the event counts are unknown', () => {
    renderHeader({
      aboutGroup: 'cnsQuest',
      upcomingEventsCount: undefined,
      pastEventsCount: undefined,
    });

    expect(getTabs()).toStrictEqual(['Overview']);
  });

  it('renders the events tabs when the user has events', () => {
    renderHeader({
      aboutGroup: 'cnsQuest',
      upcomingEventsCount: 1,
      pastEventsCount: 2,
    });

    expect(getTabs()).toStrictEqual([
      'Overview',
      'Upcoming Events (1)',
      'Past Events (2)',
    ]);
  });

  it('renders only the events tab that has events', () => {
    renderHeader({
      aboutGroup: 'cnsQuest',
      upcomingEventsCount: 0,
      pastEventsCount: 2,
    });

    expect(getTabs()).toStrictEqual(['Overview', 'Past Events (2)']);
  });

  it('hides the contact button and the copy email button', () => {
    renderHeader({ aboutGroup: 'cnsQuest' });

    expect(
      screen.queryByRole('link', { name: /Contact John/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Copy Email')).not.toBeInTheDocument();
  });

  it('keeps the external profiles', () => {
    renderHeader({ aboutGroup: 'cnsQuest', social: { github: 'john' } });

    expect(screen.getByText('External profiles:')).toBeVisible();
  });

  it('keeps the edit buttons on your own profile', () => {
    renderHeader(
      {
        aboutGroup: 'cnsQuest',
        editPersonalInfoHref: '/edit-personal',
        editContactInfoHref: '/edit-contact',
      },
      { isOwnProfile: true },
    );

    expect(screen.getByRole('link', { name: /Edit profile/ })).toHaveAttribute(
      'href',
      '/edit-personal',
    );
    expect(screen.getByRole('link', { name: /Edit contact/ })).toHaveAttribute(
      'href',
      '/edit-contact',
    );
  });

  it('does not show the award badge', () => {
    renderHeader({
      aboutGroup: 'cnsQuest',
      teams: [
        {
          id: 't1',
          role: 'Project Manager',
          displayName: 'Alpha',
          awards: [
            { name: 'Open Science Champion', date: '2024-01-01', iconUrl: 'x' },
          ],
        },
      ],
    });

    expect(
      screen.queryByAltText('Open Science Champion'),
    ).not.toBeInTheDocument();
  });
});

describe('Scientific Advisory Board profile', () => {
  it('renders the job title and Scientific Advisory Board instead of the affiliations', () => {
    renderHeader({
      aboutGroup: 'scientificAdvisoryBoard',
      jobTitle: 'Professor',
      institution: 'Some Institution',
      labs: [{ id: 'lab-1', name: 'Brighton' }],
      teams: [{ id: 't1', role: 'Project Manager', displayName: 'Alpha' }],
    });

    expect(
      screen.getByText('Professor, Scientific Advisory Board'),
    ).toBeVisible();
    expect(screen.queryByText(/Some Institution/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Brighton Lab/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Team Alpha/)).not.toBeInTheDocument();
  });

  it('renders only Scientific Advisory Board when there is no job title', () => {
    renderHeader({
      aboutGroup: 'scientificAdvisoryBoard',
      jobTitle: undefined,
    });

    expect(screen.getByText('Scientific Advisory Board')).toBeVisible();
  });

  it('renders only the overview tab and hides the contact buttons', () => {
    renderHeader({
      aboutGroup: 'scientificAdvisoryBoard',
      sharedOutputsCount: 5,
      upcomingEventsCount: 0,
      pastEventsCount: 0,
    });

    expect(
      within(screen.getByRole('navigation', { name: 'tabs' }))
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Overview']);
    expect(
      screen.queryByRole('link', { name: /Contact John/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Copy Email')).not.toBeInTheDocument();
  });
});
