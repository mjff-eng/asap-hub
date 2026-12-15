import { render, screen } from '@testing-library/react';

import UserProfileAboutGroupOverview from '../UserProfileAboutGroupOverview';

it('renders only the biography and the CNS Quest team cards', () => {
  render(
    <UserProfileAboutGroupOverview group="cnsQuest" biography="My biography" />,
  );

  expect(
    screen.getAllByRole('heading').map(({ textContent }) => textContent),
  ).toStrictEqual(['Biography', 'About the CNS Quest team']);
  expect(screen.getByText('My biography')).toBeVisible();
});

it('renders only the biography and the Scientific Advisory Board cards', () => {
  render(
    <UserProfileAboutGroupOverview
      group="scientificAdvisoryBoard"
      biography="My biography"
    />,
  );

  expect(
    screen.getAllByRole('heading').map(({ textContent }) => textContent),
  ).toStrictEqual(['Biography', 'About the Scientific Advisory Board']);
  expect(screen.getByText('My biography')).toBeVisible();
});

it('does not render the edit biography link by default', () => {
  render(
    <UserProfileAboutGroupOverview group="cnsQuest" biography="My biography" />,
  );

  expect(
    screen.queryByRole('link', { name: 'Edit biography' }),
  ).not.toBeInTheDocument();
});

it('renders the edit biography link', () => {
  render(
    <UserProfileAboutGroupOverview
      group="cnsQuest"
      biography="My biography"
      editBiographyHref="/edit-biography"
    />,
  );

  expect(screen.getByRole('link', { name: 'Edit biography' })).toHaveAttribute(
    'href',
    '/edit-biography',
  );
});
