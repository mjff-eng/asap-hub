import { render, screen } from '@testing-library/react';
import DropdownSectionTitle from '../DropdownSectionTitle';

it('renders the title as a heading', () => {
  render(<DropdownSectionTitle>My projects</DropdownSectionTitle>);
  expect(screen.getByRole('heading', { name: 'My projects' })).toBeVisible();
});
