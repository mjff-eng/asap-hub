import { render, screen } from '@testing-library/react';
import InterestGroupDetailPage from '../InterestGroupDetailPage';

describe('InterestGroupDetailPage', () => {
  it('renders the interest group title in the header', () => {
    render(<InterestGroupDetailPage title="Polygenic Risk" />);

    expect(screen.getByRole('banner')).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Polygenic Risk' }),
    ).toBeVisible();
  });

  it('renders the children', () => {
    render(
      <InterestGroupDetailPage title="Polygenic Risk">
        Content
      </InterestGroupDetailPage>,
    );

    expect(screen.getByText('Content')).toBeVisible();
  });
});
