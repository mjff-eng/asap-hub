import '@emotion/jest';
import { render, screen } from '@testing-library/react';

import PageHeader from '../PageHeader';

it('renders the title as the page heading', () => {
  render(<PageHeader title="Projects" />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Projects',
  );
});

it('renders the description without its own margin', () => {
  render(<PageHeader title="Projects" description="About the projects" />);
  expect(screen.getByText('About the projects')).toHaveStyleRule('margin', '0');
});

it('does not render a description when there is none', () => {
  const { container } = render(<PageHeader title="Projects" />);
  expect(container.querySelector('p')).not.toBeInTheDocument();
});

it('has 32px between the title and the description', () => {
  render(<PageHeader title="Projects" description="About the projects" />);
  expect(screen.getByRole('heading').parentElement).toHaveStyleRule(
    'row-gap',
    '2rem',
  );
});

it('has 24px above the title and below the description', () => {
  render(<PageHeader title="Projects" description="About the projects" />);
  const container = screen.getByRole('banner').firstChild;
  expect(container).toHaveStyleRule('padding-top', '1.5rem');
  expect(container).toHaveStyleRule('padding-bottom', '1.5rem');
});

it('has 32px above the tabs and no space below them', () => {
  render(
    <PageHeader
      title="Projects"
      description="About the projects"
      nav={<nav>Tabs</nav>}
    />,
  );
  expect(screen.getByRole('navigation').parentElement).toHaveStyleRule(
    'margin-top',
    '2rem',
  );
  expect(screen.getByRole('banner').firstChild).not.toHaveStyleRule(
    'padding-bottom',
    expect.anything(),
  );
});

it('renders the actions next to the description', () => {
  render(
    <PageHeader
      title="Analytics"
      description="Explore dashboards"
      actions={<button>Export</button>}
    />,
  );
  expect(screen.getByRole('button', { name: 'Export' })).toBeVisible();
});

it('styles the title as another heading', () => {
  const { rerender } = render(<PageHeader title="Tags Search" />);
  const defaultFontSize = getComputedStyle(
    screen.getByRole('heading'),
  ).fontSize;
  rerender(<PageHeader title="Tags Search" titleStyleAsHeading={4} />);
  expect(getComputedStyle(screen.getByRole('heading')).fontSize).not.toEqual(
    defaultFontSize,
  );
});
