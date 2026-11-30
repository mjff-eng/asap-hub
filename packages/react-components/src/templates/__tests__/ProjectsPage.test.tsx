import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import ProjectsPage from '../ProjectsPage';

const props: ComponentProps<typeof ProjectsPage> = {
  page: 'Discovery',
  searchQuery: '',
  onChangeSearchQuery: jest.fn(),
  filters: new Set(),
  onChangeFilter: jest.fn(),
};

it('renders the ProjectsPage component', () => {
  const { container } = render(
    <ProjectsPage {...props}>
      <div>Test Content</div>
    </ProjectsPage>,
  );
  expect(container.querySelector('article')).toBeInTheDocument();
  expect(container.querySelector('main')).toBeInTheDocument();
  expect(screen.getByText('Projects')).toBeVisible();
  expect(screen.getByText('Test Content')).toBeVisible();
});

it('renders the description and search inside the main content', () => {
  render(<ProjectsPage {...props} />);
  const main = screen.getByRole('main');
  expect(main).toContainElement(screen.getByRole('searchbox'));
  expect(main).toContainElement(
    screen.getByText(/Discovery Projects are collaborative research projects/i),
  );
});

describe('dynamic project type descriptions', () => {
  it.each([
    {
      page: 'Discovery' as const,
      expectedText:
        /Discovery Projects are collaborative research projects whose primary objective is to advance scientific understanding/i,
    },
    {
      page: 'Resource' as const,
      expectedText:
        /Resource Projects are projects whose primary objective is to generate research tools/i,
    },
    {
      page: 'Trainee' as const,
      expectedText:
        /Trainee Projects provide early-career scientists with dedicated support/i,
    },
  ])(
    'renders $page Projects description when page is $page',
    ({ page, expectedText }) => {
      const { getByText } = render(<ProjectsPage {...props} page={page} />);
      expect(getByText(expectedText)).toBeVisible();
    },
  );
});

describe('search functionality', () => {
  it('renders a search box with the search query', () => {
    const { getByRole } = render(
      <ProjectsPage {...props} searchQuery={'test123'} />,
    );
    expect((getByRole('searchbox') as HTMLInputElement).value).toEqual(
      'test123',
    );
  });

  it('renders the correct search placeholder', () => {
    const { getByRole } = render(<ProjectsPage {...props} />);
    expect(
      (getByRole('searchbox') as HTMLInputElement).placeholder,
    ).toMatchInlineSnapshot(`"Enter project name, keyword, …"`);
  });

  it('calls onChangeSearchQuery when typing', async () => {
    const mockOnChangeSearchQuery = jest.fn();
    const { getByRole } = render(
      <ProjectsPage {...props} onChangeSearchQuery={mockOnChangeSearchQuery} />,
    );

    const input = getByRole('searchbox');

    await userEvent.type(input, 'test');

    expect(mockOnChangeSearchQuery).toHaveBeenLastCalledWith('test');
  });

  it('does not render the search box when showSearch is false', () => {
    const { queryByRole } = render(
      <ProjectsPage {...props} showSearch={false} />,
    );
    expect(queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('does not render project type description when showSearch is false', () => {
    const { queryByText } = render(
      <ProjectsPage {...props} page="Discovery" showSearch={false} />,
    );
    expect(
      queryByText(/Discovery Projects are collaborative research projects/i),
    ).not.toBeInTheDocument();
  });
});

describe('filter functionality', () => {
  it('renders filter button', () => {
    const { getByRole } = render(<ProjectsPage {...props} />);
    expect(getByRole('button', { name: /filter/i })).toBeInTheDocument();
  });

  it('renders with onChangeFilter callback', () => {
    const mockOnChangeFilter = jest.fn();
    const { getByRole } = render(
      <ProjectsPage {...props} onChangeFilter={mockOnChangeFilter} />,
    );
    expect(getByRole('button', { name: /filter/i })).toBeInTheDocument();
  });

  it('renders with filters set', () => {
    const filters = new Set(['Active', 'Genetics']);
    const { getByRole } = render(<ProjectsPage {...props} filters={filters} />);
    // Filters component should be rendered (verified by presence of Filter button)
    expect(getByRole('button', { name: /filter/i })).toBeInTheDocument();
  });
});
