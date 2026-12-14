import { render, screen } from '@testing-library/react';
import InterestGroupsPage from '../InterestGroupsPage';

describe('InterestGroupsPage', () => {
  it('renders a banner', () => {
    render(<InterestGroupsPage />);
    expect(screen.getByRole('banner')).toBeVisible();
  });
  it('renders the children', () => {
    render(<InterestGroupsPage>Content</InterestGroupsPage>);
    expect(screen.getByText('Content')).toBeVisible();
  });
});
