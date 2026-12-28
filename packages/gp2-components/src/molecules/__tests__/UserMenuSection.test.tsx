import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import UserMenuSection from '../UserMenuSection';

const renderSection = () =>
  render(
    <MemoryRouter>
      <UserMenuSection
        title="My working groups"
        icon={<svg data-testid="section-icon" />}
        items={[
          { title: 'First Group', href: '/working-groups/1' },
          { title: 'Second Group', href: '/working-groups/2' },
        ]}
      />
    </MemoryRouter>,
  );

describe('UserMenuSection', () => {
  it('renders the title as a heading', () => {
    renderSection();
    expect(
      screen.getByRole('heading', { name: 'My working groups' }),
    ).toBeVisible();
  });

  it('links each item', () => {
    renderSection();
    expect(screen.getByRole('link', { name: 'First Group' })).toHaveAttribute(
      'href',
      '/working-groups/1',
    );
    expect(screen.getByRole('link', { name: 'Second Group' })).toHaveAttribute(
      'href',
      '/working-groups/2',
    );
  });

  it('shows the icon next to each item', () => {
    renderSection();
    expect(screen.getAllByTestId('section-icon')).toHaveLength(2);
  });
});
