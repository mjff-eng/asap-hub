import { createUserResponse } from '@asap-hub/fixtures';
import { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import AboutWhosInvolved from '../AboutWhosInvolved';

const props: ComponentProps<typeof AboutWhosInvolved> = {
  asapAreas: [],
  scientificAdvisoryBoard: [
    { ...createUserResponse({}, 0), id: 'sab-1', displayName: 'Ada Board' },
  ],
  cnsQuestMembers: [
    { ...createUserResponse({}, 1), id: 'cns-1', displayName: 'Cal Quest' },
  ],
};

const renderWhosInvolved = (
  path = '/',
  overrides: Partial<typeof props> = {},
) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AboutWhosInvolved {...props} {...overrides} />
    </MemoryRouter>,
  );

const asapAreas: ComponentProps<typeof AboutWhosInvolved>['asapAreas'] = [
  {
    id: 'events',
    name: 'Events',
    objective: 'Events objective',
    primaryEmail: 'events@example.com',
    members: [],
  },
  {
    id: 'research',
    name: 'Research Operations',
    objective: 'Research objective',
    primaryEmail: 'research@example.com',
    members: [],
  },
];

it('renders the Scientific Advisory Board and CNS Quest members', () => {
  renderWhosInvolved();

  expect(
    screen.getByRole('heading', { name: 'Meet the Scientific Advisory Board' }),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Ada Board' })).toBeVisible();
  expect(
    screen.getByRole('heading', { name: 'Meet the CNS Quest Team' }),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Cal Quest' })).toBeVisible();
});

it('renders the tech support link', () => {
  renderWhosInvolved();

  expect(
    screen.getByRole('link', { name: 'Contact tech support' }),
  ).toHaveAttribute('href', expect.stringMatching(/^mailto:/));
});

it('anchors the CNS Quest members card', () => {
  renderWhosInvolved();

  expect(
    screen
      .getByRole('heading', { name: 'Meet the CNS Quest Team' })
      .closest('#cns-quest-members'),
  ).toBeInTheDocument();
});

it('anchors the Scientific Advisory Board card', () => {
  renderWhosInvolved();

  expect(
    screen
      .getByRole('heading', { name: 'Meet the Scientific Advisory Board' })
      .closest('#scientific-advisory-board-members'),
  ).toBeInTheDocument();
});

it('opens the area given in the URL', () => {
  renderWhosInvolved('/?area=research#asap-areas', { asapAreas });

  expect(
    screen.getByRole('heading', { name: 'Research Operations' }),
  ).toBeVisible();
});

it('opens the first area without one in the URL', () => {
  renderWhosInvolved('/', { asapAreas });

  expect(screen.getByRole('heading', { name: 'Events' })).toBeVisible();
});

it('anchors the ASAP areas', () => {
  renderWhosInvolved('/', { asapAreas });

  expect(
    screen.getByRole('heading', { name: 'Events' }).closest('#asap-areas'),
  ).toBeInTheDocument();
});
