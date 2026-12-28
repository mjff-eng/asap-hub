import { render, screen } from '@testing-library/react';
import { about } from '@asap-hub/routing';

import AboutAsapCard from '../AboutAsapCard';

it('renders the ASAP description', () => {
  render(<AboutAsapCard />);

  expect(screen.getByRole('heading', { name: 'About ASAP' })).toBeVisible();
  expect(
    screen.getByText(/Aligning Science Across Parkinson's \(ASAP\) initiative/),
  ).toBeVisible();
});

it('links to the initiative page', () => {
  render(<AboutAsapCard />);

  expect(screen.getByRole('link', { name: /Read about ASAP/ })).toHaveAttribute(
    'href',
    about({}).initiative({}).$,
  );
});
