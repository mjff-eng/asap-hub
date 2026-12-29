import { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import { createUserResponse } from '@asap-hub/fixtures';
import { disable, reset } from '@asap-hub/flags';
import { UserTeam } from '@asap-hub/model';
import { UserProfileContext } from '@asap-hub/react-context';

import UserProfileOverview from '../UserProfileOverview';

const props: ComponentProps<typeof UserProfileOverview> = {
  ...createUserResponse(),
  role: 'Grantee',
  biography: 'My biography',
  questions: ['First question?'],
};

it('renders every overview card', () => {
  render(<UserProfileOverview {...props} />);

  expect(screen.getByRole('heading', { name: 'Biography' })).toBeVisible();
  expect(
    screen.getByRole('heading', { name: 'Expertise and Resources' }),
  ).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Role' })).toBeVisible();
  expect(
    screen.getByRole('heading', { name: /Recent Publications/ }),
  ).toBeVisible();
});

it('renders the open questions for non staff', () => {
  render(<UserProfileOverview {...props} />);

  expect(screen.getByText('First question?')).toBeVisible();
});

it('hides the open questions for staff', () => {
  render(<UserProfileOverview {...props} role="Staff" />);

  expect(screen.queryByText('First question?')).not.toBeInTheDocument();
  expect(
    screen.queryByRole('heading', { name: 'Open Questions' }),
  ).not.toBeInTheDocument();
});

it('renders the badges card when a team has an award', () => {
  render(
    <UserProfileOverview
      {...props}
      teams={[
        {
          id: 'team-1',
          displayName: 'Team 1',
          role: 'Project Manager',
          awards: [
            {
              name: 'Open Science Champion',
              date: '2024-01-01',
              iconUrl: 'icon',
            },
          ],
        },
      ]}
    />,
  );

  expect(screen.getByRole('heading', { name: 'Badges' })).toBeVisible();
});

it('does not render the badges card without awards', () => {
  render(<UserProfileOverview {...props} teams={[]} />);

  expect(
    screen.queryByRole('heading', { name: 'Badges' }),
  ).not.toBeInTheDocument();
});

it('passes each edit href to its card', () => {
  render(
    <UserProfileOverview
      {...props}
      editHrefs={{
        biography: '/edit-biography',
        expertiseAndResources: '/edit-expertise',
        role: '/edit-role',
      }}
    />,
  );

  expect(screen.getByRole('link', { name: 'Edit biography' })).toHaveAttribute(
    'href',
    '/edit-biography',
  );
  expect(
    screen.getByRole('link', { name: 'Edit expertise and resources' }),
  ).toHaveAttribute('href', '/edit-expertise');
  expect(screen.getByRole('link', { name: 'Edit role' })).toHaveAttribute(
    'href',
    '/edit-role',
  );
});

describe('contact card', () => {
  it('renders for an active member on another profile', () => {
    render(
      <UserProfileOverview
        {...props}
        displayName="John Doe"
        email="john@example.com"
        contactEmail="contact@example.com"
        alumniSinceDate={undefined}
      />,
    );

    expect(screen.getByText(/John Doe is available to help/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'mailto:contact@example.com',
    );
  });

  it('falls back to the email when there is no contact email', () => {
    render(
      <UserProfileOverview
        {...props}
        email="john@example.com"
        contactEmail={undefined}
        alumniSinceDate={undefined}
      />,
    );

    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'mailto:john@example.com',
    );
  });

  it('is hidden on your own profile', () => {
    render(
      <UserProfileContext.Provider value={{ isOwnProfile: true }}>
        <UserProfileOverview {...props} alumniSinceDate={undefined} />
      </UserProfileContext.Provider>,
    );

    expect(screen.queryByText(/is available to help/)).not.toBeInTheDocument();
  });

  it('is hidden for alumni', () => {
    render(
      <UserProfileOverview
        {...props}
        alumniSinceDate="2020-01-01T00:00:00.000Z"
      />,
    );

    expect(screen.queryByText(/is available to help/)).not.toBeInTheDocument();
  });
});

describe('Team ASAP member', () => {
  const asapTeam: UserTeam = {
    id: 'team-asap',
    displayName: 'ASAP',
    isAsapTeam: true,
    role: 'Key Personnel',
    asapAreas: [
      { id: 'area-1', name: 'Data Science', objective: 'Area objective' },
    ],
  };

  afterEach(reset);

  it('shows the tags card instead of expertise and resources', () => {
    render(
      <UserProfileOverview
        {...props}
        teams={[asapTeam]}
        tags={[{ id: '1', name: 'Neurology' }]}
        editHrefs={{ expertiseAndResources: '/edit-tags' }}
      />,
    );

    expect(
      screen.queryByRole('heading', { name: 'Expertise and Resources' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tags' })).toBeVisible();
    expect(screen.getByText('Neurology')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Edit tags' })).toHaveAttribute(
      'href',
      '/edit-tags',
    );
  });

  it('shows the areas in the role card', () => {
    render(<UserProfileOverview {...props} teams={[asapTeam]} />);

    expect(
      screen.getByText(/works in Data Science, an area within Team ASAP/),
    ).toBeVisible();
  });

  it('ignores a past Team ASAP membership', () => {
    render(
      <UserProfileOverview
        {...props}
        teams={[{ ...asapTeam, inactiveSinceDate: '2024-01-01' }]}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Expertise and Resources' }),
    ).toBeVisible();
    expect(screen.queryByText(/within Team ASAP/)).not.toBeInTheDocument();
  });

  it('keeps expertise and resources when ABOUT_ASAP_TABS is disabled', () => {
    disable('ABOUT_ASAP_TABS');
    render(<UserProfileOverview {...props} teams={[asapTeam]} />);

    expect(
      screen.getByRole('heading', { name: 'Expertise and Resources' }),
    ).toBeVisible();
    expect(screen.queryByText(/within Team ASAP/)).not.toBeInTheDocument();
  });
});
