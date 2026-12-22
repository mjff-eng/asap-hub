import { matchers } from '@emotion/jest';
import { render, screen } from '@testing-library/react';
import ProjectSummaryHeader from '../ProjectSummaryHeader';

expect.extend(matchers);

describe('ProjectSummaryHeader', () => {
  const defaultProps = {
    status: 'Active' as const,
    traineeProject: false,
    opportunitiesAvailable: false,
  };
  it('renders the project status', () => {
    render(<ProjectSummaryHeader {...defaultProps} />);
    expect(screen.getByText(/active/i)).toBeVisible();
  });
  it('render the traineeProject pill if true', () => {
    render(<ProjectSummaryHeader {...defaultProps} traineeProject />);
    expect(screen.getByText(/trainee project/i)).toBeVisible();
  });
  it('render the opportunities available pill', () => {
    render(
      <ProjectSummaryHeader {...defaultProps} opportunitiesAvailable={true} />,
    );
    expect(screen.getByText(/opportunities available/i)).toBeVisible();
  });
  it('renders every pill without margin so they line up', () => {
    render(
      <ProjectSummaryHeader
        {...defaultProps}
        traineeProject
        opportunitiesAvailable
      />,
    );
    ['Active', 'Opportunities available', 'Trainee project'].forEach(
      (label) => {
        const pill = screen.getByText(label).closest('span')?.parentElement;
        expect(pill).toHaveStyleRule('margin', '0');
      },
    );
  });
  it('renders the project proposed link', () => {
    const props = {
      ...defaultProps,
      projectProposalUrl: 'www.google.com',
    };
    render(<ProjectSummaryHeader {...props} />);
    expect(screen.getByText('View proposal').closest('a')).toHaveAttribute(
      'href',
      'www.google.com',
    );
  });

  it('does not render the proposed link if not available', () => {
    render(<ProjectSummaryHeader {...defaultProps} />);
    expect(screen.queryByText('View proposal')).not.toBeInTheDocument();
  });
});
