import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import InterestGroupDetailHeader from '../InterestGroupDetailHeader';

describe('InterestGroupDetailHeader', () => {
  const defaultProps: ComponentProps<typeof InterestGroupDetailHeader> = {
    id: 'ig-1',
    title: 'Long-read sequencing',
    active: true,
    contactEmail: 'ig@example.com',
    googleDrive: 'https://drive.google.com/ig-1',
    upcomingTotal: 3,
    pastTotal: 7,
  };

  it('renders the title', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    expect(
      screen.getByRole('heading', { name: 'Long-read sequencing' }),
    ).toBeVisible();
  });

  it('renders the breadcrumbs', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    const breadcrumbs = screen.getByRole('navigation', {
      name: 'breadcrumbs',
    });
    expect(breadcrumbs).toHaveTextContent(
      'Interest GroupsLong-read sequencing',
    );
    expect(
      screen.getByRole('link', { name: 'Interest Groups' }),
    ).toHaveAttribute('href', '/interest-groups');
  });

  it('renders the active and interest group pills', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    expect(screen.getByText('Active')).toBeVisible();
    expect(screen.getByText('Interest Group')).toBeVisible();
  });

  it('renders the inactive pill when the group is inactive', () => {
    render(<InterestGroupDetailHeader {...defaultProps} active={false} />);

    expect(screen.getByText('Inactive')).toBeVisible();
    expect(screen.queryByText('Active')).not.toBeInTheDocument();
  });

  it('renders the access drive link when there is a drive', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    expect(screen.getByRole('link', { name: /access drive/i })).toHaveAttribute(
      'href',
      'https://drive.google.com/ig-1',
    );
  });

  it('does not render the access drive link without a drive', () => {
    render(
      <InterestGroupDetailHeader {...defaultProps} googleDrive={undefined} />,
    );

    expect(
      screen.queryByRole('link', { name: /access drive/i }),
    ).not.toBeInTheDocument();
  });

  it('renders the contact link and copy button when the group is active', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    expect(
      screen.getByRole('link', { name: /contact interest group/i }),
    ).toHaveAttribute('href', 'mailto:ig@example.com');
    expect(screen.getByRole('button', { name: /copy/i })).toBeVisible();
  });

  it('copies the contact email', async () => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn() } });
    render(<InterestGroupDetailHeader {...defaultProps} />);

    await userEvent.click(screen.getByRole('button', { name: /copy/i }));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      'ig@example.com',
    );
  });

  it('does not render the contact link when the group is inactive', () => {
    render(<InterestGroupDetailHeader {...defaultProps} active={false} />);

    expect(
      screen.queryByRole('link', { name: /contact interest group/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /copy/i }),
    ).not.toBeInTheDocument();
  });

  it('renders the overview tab', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/interest-groups/ig-1/overview',
    );
  });

  it('renders the upcoming and past events tabs with their totals', () => {
    render(<InterestGroupDetailHeader {...defaultProps} />);

    expect(
      screen.getByRole('link', { name: 'Upcoming Events (3)' }),
    ).toHaveAttribute('href', '/interest-groups/ig-1/upcoming');
    expect(
      screen.getByRole('link', { name: 'Past Events (7)' }),
    ).toHaveAttribute('href', '/interest-groups/ig-1/past');
  });
});
