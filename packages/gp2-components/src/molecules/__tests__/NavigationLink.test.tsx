import { disable } from '@asap-hub/flags';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import NavigationLink from '../NavigationLink';

describe('NavigationLink', () => {
  it('renders the icon', () => {
    render(
      <MemoryRouter>
        <NavigationLink href="/" icon={<svg />} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link')).toContainHTML('<svg');
  });
  it('renders the children', () => {
    render(
      <MemoryRouter>
        <NavigationLink href="/">Network</NavigationLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link')).toHaveTextContent('Network');
  });
  it('renders the children without an icon when the interest groups flag is off', () => {
    disable('GP2_INTEREST_GROUPS');
    render(
      <MemoryRouter>
        <NavigationLink href="/">Network</NavigationLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link')).toHaveTextContent('Network');
  });
});
