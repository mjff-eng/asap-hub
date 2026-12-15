import { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import { createUserListItemResponse } from '@asap-hub/fixtures';
import { disable, enable } from '@asap-hub/flags';

import PeopleCard from '../PeopleCard';

const props: ComponentProps<typeof PeopleCard> = createUserListItemResponse();

it('renders the display name', () => {
  const { getByRole } = render(
    <PeopleCard {...props} fullDisplayName="John Doe" />,
  );
  expect(getByRole('heading').textContent).toEqual('John Doe');
  expect(getByRole('heading').tagName).toEqual('H2');
});

it('renders the display name and degree', () => {
  const { getByRole } = render(
    <PeopleCard {...props} fullDisplayName="John Doe" degree={'BA'} />,
  );
  expect(getByRole('heading').textContent).toEqual('John Doe, BA');
  expect(getByRole('heading').tagName).toEqual('H2');
});

it('renders the date in the correct format', () => {
  const { getByText } = render(
    <PeopleCard {...props} createdDate="2021-01-01" />,
  );
  expect(getByText(/joined/i).textContent).toMatchInlineSnapshot(
    `"Joined: 1st January 2021"`,
  );
});

it('renders the date and label in the correct form for alumni users', () => {
  const { getByText } = render(
    <PeopleCard
      {...props}
      createdDate="2021-01-01"
      alumniSinceDate="2021-01-02"
    />,
  );
  expect(getByText('Alumni since: 2nd January 2021')).toBeVisible();
});

it('links to the profile', () => {
  const { getByText } = render(
    <PeopleCard {...props} fullDisplayName="John Doe" id="42" />,
  );

  expect(getByText('John Doe').closest('a')).toHaveAttribute(
    'href',
    expect.stringMatching(/42$/),
  );
});

describe('alumni badge', () => {
  it('renders the alumni badge when required', () => {
    render(<PeopleCard {...props} alumniSinceDate="2022-01-01" />);

    expect(screen.getByText('Alumni')).toBeInTheDocument();
    expect(screen.getByTitle('Alumni Member')).toBeInTheDocument();
  });
  it('does not render alumni badge for non alumni', () => {
    render(<PeopleCard {...props} alumniSinceDate={undefined} />);

    expect(screen.queryByText('Alumni')).not.toBeInTheDocument();
    expect(screen.queryByTitle('Alumni Member')).not.toBeInTheDocument();
  });
});

describe('award badge', () => {
  const teamWithAwards = [
    {
      id: 'team-1',
      displayName: 'Team 1',
      role: 'Project Manager' as const,
      awards: [
        { name: 'Open Science Champion', date: '2023-01-01', iconUrl: 'old' },
        { name: 'Open Science Champion', date: '2024-01-01', iconUrl: 'new' },
      ],
    },
  ];

  it('overlays the most recent award badge on the avatar', () => {
    render(<PeopleCard {...props} teams={teamWithAwards} />);

    const badge = screen.getByAltText('Open Science Champion');
    expect(badge).toHaveAttribute('src', 'new');
  });

  it('does not render an award badge when the user has none', () => {
    render(
      <PeopleCard {...props} teams={[{ ...teamWithAwards[0]!, awards: [] }]} />,
    );

    expect(
      screen.queryByAltText('Open Science Champion'),
    ).not.toBeInTheDocument();
  });

  it('does not render an award badge when the latest award has no icon', () => {
    render(
      <PeopleCard
        {...props}
        teams={[
          {
            ...teamWithAwards[0]!,
            awards: [{ name: 'Open Science Champion', date: '2024-01-01' }],
          },
        ]}
      />,
    );

    expect(
      screen.queryByAltText('Open Science Champion'),
    ).not.toBeInTheDocument();
  });
});

describe('CNS Quest member', () => {
  const cnsQuestProps: ComponentProps<typeof PeopleCard> = {
    ...props,
    isCnsQuestMember: true,
    jobTitle: 'Director',
    institution: 'Some Institution',
    labs: [{ id: 'lab-1', name: 'Brighton' }],
    teams: [{ id: 'team-1', displayName: 'Alpha', role: 'Project Manager' }],
    city: 'Toronto',
    country: 'Canada',
    tags: [{ id: 'tag-1', name: 'Neurology' }],
  };

  beforeEach(() => {
    enable('ABOUT_ASAP_TABS');
  });

  it('renders the job title and the CNS Quest Team instead of the affiliations', () => {
    render(<PeopleCard {...cnsQuestProps} />);

    expect(screen.getByText('Director, CNS Quest Team')).toBeVisible();
    expect(screen.queryByText(/Some Institution/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Brighton Lab/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Team Alpha/)).not.toBeInTheDocument();
  });

  it('renders only the CNS Quest Team when there is no job title', () => {
    render(<PeopleCard {...cnsQuestProps} jobTitle={undefined} />);

    expect(screen.getByText('CNS Quest Team')).toBeVisible();
  });

  it('does not render the no team affiliation message', () => {
    render(<PeopleCard {...cnsQuestProps} teams={[]} />);

    expect(screen.queryByText('No team affiliation')).not.toBeInTheDocument();
  });

  it('keeps the location, the tags and the joined date', () => {
    render(<PeopleCard {...cnsQuestProps} createdDate="2021-01-01" />);

    expect(screen.getByText(/Toronto/)).toBeVisible();
    expect(screen.getByText('Neurology')).toBeVisible();
    expect(screen.getByText('Joined: 1st January 2021')).toBeVisible();
  });

  it('renders the regular affiliations when the flag is disabled', () => {
    disable('ABOUT_ASAP_TABS');
    render(<PeopleCard {...cnsQuestProps} />);

    expect(screen.queryByText(/CNS Quest Team/)).not.toBeInTheDocument();
    expect(screen.getByText(/Director at Some Institution/)).toBeVisible();
    expect(screen.getByText('Team Alpha')).toBeVisible();
  });

  it('renders the regular affiliations for other users', () => {
    render(<PeopleCard {...cnsQuestProps} isCnsQuestMember={false} />);

    expect(screen.queryByText(/CNS Quest Team/)).not.toBeInTheDocument();
    expect(screen.getByText('Team Alpha')).toBeVisible();
  });
});

describe('Scientific Advisory Board member', () => {
  const sabProps: ComponentProps<typeof PeopleCard> = {
    ...props,
    isScientificAdvisoryBoardMember: true,
    jobTitle: 'Professor',
    institution: 'Some Institution',
    labs: [{ id: 'lab-1', name: 'Brighton' }],
    teams: [{ id: 'team-1', displayName: 'Alpha', role: 'Project Manager' }],
  };

  beforeEach(() => {
    enable('ABOUT_ASAP_TABS');
  });

  it('renders the job title and the Scientific Advisory Board instead of the affiliations', () => {
    render(<PeopleCard {...sabProps} />);

    expect(
      screen.getByText('Professor, Scientific Advisory Board'),
    ).toBeVisible();
    expect(screen.queryByText(/Some Institution/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Brighton Lab/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Team Alpha/)).not.toBeInTheDocument();
  });

  it('renders only the Scientific Advisory Board when there is no job title', () => {
    render(<PeopleCard {...sabProps} jobTitle={undefined} />);

    expect(screen.getByText('Scientific Advisory Board')).toBeVisible();
  });

  it('takes precedence over the CNS Quest Team', () => {
    render(<PeopleCard {...sabProps} isCnsQuestMember />);

    expect(
      screen.getByText('Professor, Scientific Advisory Board'),
    ).toBeVisible();
    expect(screen.queryByText(/CNS Quest Team/)).not.toBeInTheDocument();
  });

  it('renders the regular affiliations when the flag is disabled', () => {
    disable('ABOUT_ASAP_TABS');
    render(<PeopleCard {...sabProps} />);

    expect(
      screen.queryByText(/Scientific Advisory Board/),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Professor at Some Institution/)).toBeVisible();
    expect(screen.getByText('Team Alpha')).toBeVisible();
  });
});
