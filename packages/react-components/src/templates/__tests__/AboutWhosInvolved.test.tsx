import { createUserResponse } from '@asap-hub/fixtures';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import AboutWhosInvolved from '../AboutWhosInvolved';

const props = {
  asapAreas: [],
  scientificAdvisoryBoard: [
    { ...createUserResponse({}, 0), id: 'sab-1', displayName: 'Ada Board' },
  ],
  cnsQuestMembers: [
    { ...createUserResponse({}, 1), id: 'cns-1', displayName: 'Cal Quest' },
  ],
};

const renderWhosInvolved = () =>
  render(
    <MemoryRouter>
      <AboutWhosInvolved {...props} />
    </MemoryRouter>,
  );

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
