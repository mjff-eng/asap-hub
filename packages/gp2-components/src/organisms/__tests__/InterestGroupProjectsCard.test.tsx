import { gp2 as gp2Model } from '@asap-hub/model';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InterestGroupProjectsCard from '../InterestGroupProjectsCard';

const createProject = (
  index: number,
  overrides: Partial<gp2Model.InterestGroupProject> = {},
): gp2Model.InterestGroupProject => ({
  id: `project-${index}`,
  title: `Project ${index}`,
  status: 'Active',
  membersCount: 2,
  ...overrides,
});

const createProjects = (count: number) =>
  Array.from({ length: count }, (_, index) => createProject(index + 1));

describe('InterestGroupProjectsCard', () => {
  it('renders the title with the number of projects', () => {
    render(<InterestGroupProjectsCard projects={createProjects(3)} />);

    expect(
      screen.getByRole('heading', { name: 'Related Projects (3)' }),
    ).toBeVisible();
  });

  it('renders a row with the link, member count and status of each project', () => {
    render(
      <InterestGroupProjectsCard
        projects={[
          createProject(1, { membersCount: 1, status: 'Paused' }),
          createProject(2, { membersCount: 5, status: 'Completed' }),
        ]}
      />,
    );

    const [, firstRow, secondRow] = screen.getAllByRole('row');
    expect(
      within(firstRow!).getByRole('link', { name: 'Project 1' }),
    ).toHaveAttribute('href', '/projects/project-1');
    expect(within(firstRow!).getByText('1 member')).toBeVisible();
    expect(within(firstRow!).getByText('Paused')).toBeVisible();
    expect(within(secondRow!).getByText('5 members')).toBeVisible();
    expect(within(secondRow!).getByText('Completed')).toBeVisible();
  });

  it('renders zero members when the project has no member count', () => {
    render(
      <InterestGroupProjectsCard
        projects={[createProject(1, { membersCount: undefined })]}
      />,
    );

    expect(screen.getByText('0 members')).toBeVisible();
  });

  it('renders the empty state when there are no projects', () => {
    render(<InterestGroupProjectsCard projects={[]} />);

    expect(screen.getByText('No related projects.')).toBeVisible();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('does not render view more with five projects', () => {
    render(<InterestGroupProjectsCard projects={createProjects(5)} />);

    expect(
      screen.queryByRole('button', { name: /view/i }),
    ).not.toBeInTheDocument();
  });

  it('shows five projects and toggles the rest with view more', async () => {
    render(<InterestGroupProjectsCard projects={createProjects(7)} />);

    expect(screen.getByText('Project 5')).toBeVisible();
    expect(screen.queryByText('Project 6')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /view more/i }));
    expect(screen.getByText('Project 6')).toBeVisible();
    expect(screen.getByText('Project 7')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: /view less/i }));
    expect(screen.queryByText('Project 6')).not.toBeInTheDocument();
  });
});
