import { render, screen } from '@testing-library/react';

import UserProfileCnsQuestCard from '../UserProfileCnsQuestCard';

it('renders the title and the description', () => {
  render(<UserProfileCnsQuestCard />);

  expect(
    screen.getByRole('heading', { name: 'About the CNS Quest team' }),
  ).toBeVisible();
  expect(screen.getByText(/The team from CNS Quest/)).toBeVisible();
});

it('links to the CNS Quest members section of the About ASAP page', () => {
  render(<UserProfileCnsQuestCard />);

  expect(screen.getByRole('link', { name: 'See all members' })).toHaveAttribute(
    'href',
    '/about/whos-involved#cns-quest-members',
  );
});
