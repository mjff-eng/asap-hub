import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { AnalyticsLeadershipPageBody } from '..';

describe('AnalyticsLeadershipPageBody', () => {
  const props: ComponentProps<typeof AnalyticsLeadershipPageBody> = {
    setMetric: () => {},
    exportResults: () => Promise.resolve(),
    metric: 'interest-group',
    setTags: jest.fn(),
    tags: [],
    children: <></>,
  };

  it('renders interest group tab', () => {
    const { getAllByText } = render(
      <AnalyticsLeadershipPageBody {...props} metric="interest-group" />,
    );

    expect(getAllByText('Interest Group Leadership & Membership').length).toBe(
      2,
    );
  });

  it('renders working group tab', () => {
    const { getAllByText } = render(
      <AnalyticsLeadershipPageBody {...props} metric="working-group" />,
    );

    expect(getAllByText('Working Group Leadership & Membership').length).toBe(
      2,
    );
  });

  it('does not display OS champion option in dropdown', async () => {
    render(<AnalyticsLeadershipPageBody {...props} metric="working-group" />);

    const dropdowns = screen.getAllByRole('combobox', { hidden: false });
    await userEvent.click(dropdowns[0] as Element);
    await waitFor(() => {
      expect(
        screen.getByText('Interest Group Leadership & Membership'),
      ).toBeInTheDocument();
    });
    expect(screen.queryByText('Open Science Champion')).not.toBeInTheDocument();
  });
});
