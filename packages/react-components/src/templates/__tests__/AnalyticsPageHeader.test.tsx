import { render, screen } from '@testing-library/react';

import AnalyticsPageHeader from '../AnalyticsPageHeader';

it('renders the header', () => {
  render(<AnalyticsPageHeader onExportAnalytics={jest.fn} />);
  expect(screen.getByText(/Analytics/, { selector: 'h1' })).toBeVisible();
});

it('renders the Awards tab', () => {
  render(<AnalyticsPageHeader onExportAnalytics={jest.fn} />);
  expect(screen.getByRole('link', { name: /Awards/ })).toBeVisible();
});
