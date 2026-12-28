import { render, screen } from '@testing-library/react';
import DropdownDivider from '../DropdownDivider';

it('renders a separator', () => {
  render(<DropdownDivider />);
  expect(screen.getByRole('separator')).toBeVisible();
});
