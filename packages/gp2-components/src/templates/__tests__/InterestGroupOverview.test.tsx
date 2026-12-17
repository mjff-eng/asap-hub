import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import InterestGroupOverview from '../InterestGroupOverview';

describe('InterestGroupOverview', () => {
  const { description, leaders, projects, tags, contactEmail } =
    gp2Fixtures.createInterestGroupResponse();
  const defaultProps: ComponentProps<typeof InterestGroupOverview> = {
    description,
    leaders,
    projects,
    tags,
    contactEmail,
    active: true,
  };

  it('renders the description', () => {
    render(<InterestGroupOverview {...defaultProps} />);

    expect(screen.getByRole('heading', { name: 'Description' })).toBeVisible();
    expect(screen.getByText(description)).toBeVisible();
  });

  it('renders the leaders and related projects cards', () => {
    render(<InterestGroupOverview {...defaultProps} />);

    expect(screen.getByRole('heading', { name: 'Leaders (1)' })).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Related Projects (1)' }),
    ).toBeVisible();
  });

  it('renders the tags', () => {
    render(<InterestGroupOverview {...defaultProps} />);

    expect(screen.getByRole('heading', { name: 'Tags' })).toBeVisible();
    expect(screen.getByText('RNA')).toBeVisible();
  });

  it('does not render the tags card without tags', () => {
    render(<InterestGroupOverview {...defaultProps} tags={[]} />);

    expect(
      screen.queryByRole('heading', { name: 'Tags' }),
    ).not.toBeInTheDocument();
  });

  it('renders the help card with a link to the contact email', () => {
    render(<InterestGroupOverview {...defaultProps} />);

    expect(screen.getByText('Have additional questions?')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      `mailto:${contactEmail}`,
    );
  });

  it('does not render the help card when the group is inactive', () => {
    render(<InterestGroupOverview {...defaultProps} active={false} />);

    expect(
      screen.queryByText('Have additional questions?'),
    ).not.toBeInTheDocument();
  });
});
