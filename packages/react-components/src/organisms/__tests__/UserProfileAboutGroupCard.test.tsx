import { render, screen } from '@testing-library/react';

import UserProfileAboutGroupCard from '../UserProfileAboutGroupCard';

describe('for the CNS Quest team', () => {
  it('renders the title and the description', () => {
    render(<UserProfileAboutGroupCard group="cnsQuest" />);

    expect(
      screen.getByRole('heading', { name: 'About the CNS Quest team' }),
    ).toBeVisible();
    expect(screen.getByText(/The team from CNS Quest/)).toBeVisible();
  });

  it('links to the CNS Quest members section of the About ASAP page', () => {
    render(<UserProfileAboutGroupCard group="cnsQuest" />);

    expect(
      screen.getByRole('link', { name: 'See all members' }),
    ).toHaveAttribute('href', '/about/whos-involved#cns-quest-members');
  });
});

describe('for the Scientific Advisory Board', () => {
  it('renders the title and the description', () => {
    render(<UserProfileAboutGroupCard group="scientificAdvisoryBoard" />);

    expect(
      screen.getByRole('heading', {
        name: 'About the Scientific Advisory Board',
      }),
    ).toBeVisible();
    expect(
      screen.getByText(
        'External scientists who advise ASAP on research strategy and priorities.',
      ),
    ).toBeVisible();
  });

  it('links to the Scientific Advisory Board section of the About ASAP page', () => {
    render(<UserProfileAboutGroupCard group="scientificAdvisoryBoard" />);

    expect(
      screen.getByRole('link', { name: 'See all members' }),
    ).toHaveAttribute(
      'href',
      '/about/whos-involved#scientific-advisory-board-members',
    );
  });
});
