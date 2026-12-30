import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import InterestGroupDetailPage from '../InterestGroupDetailPage';

describe('InterestGroupDetailPage', () => {
  const defaultProps: ComponentProps<typeof InterestGroupDetailPage> = {
    id: 'ig-1',
    title: 'Polygenic Risk',
    active: true,
    contactEmail: 'ig@example.com',
    upcomingTotal: 0,
    pastTotal: 0,
  };

  it('renders the interest group title in the header', () => {
    render(<InterestGroupDetailPage {...defaultProps} />);

    expect(screen.getByRole('banner')).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Polygenic Risk' }),
    ).toBeVisible();
  });

  it('renders the children', () => {
    render(
      <InterestGroupDetailPage {...defaultProps}>
        Content
      </InterestGroupDetailPage>,
    );

    expect(screen.getByText('Content')).toBeVisible();
  });

  it('does not render the inactive banner when the group is active', () => {
    render(<InterestGroupDetailPage {...defaultProps} />);

    expect(
      screen.queryByText(/this group is inactive/i),
    ).not.toBeInTheDocument();
  });

  it('renders the inactive banner when the group is inactive', () => {
    render(<InterestGroupDetailPage {...defaultProps} active={false} />);

    expect(
      screen.getByText(
        'This group is inactive and might not have all content available.',
      ),
    ).toBeVisible();
  });
});
