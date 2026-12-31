import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import InterestGroupsBody from '../InterestGroupsBody';

describe('InterestGroupsBody', () => {
  const interestGroup = {
    id: 'ig-1',
    title: 'Polygenic Risk',
    shortDescription: 'A short description.',
    active: true,
    tags: [],
    leaders: [],
  };
  const props: ComponentProps<typeof InterestGroupsBody> = {
    interestGroups: [interestGroup],
    numberOfItems: 1,
    numberOfPages: 1,
    currentPageIndex: 0,
    renderPageHref: () => '',
  };

  it('renders the interest groups', () => {
    render(
      <InterestGroupsBody
        {...props}
        interestGroups={[
          interestGroup,
          { ...interestGroup, id: 'ig-2', title: 'Clinical Phenotyping' },
        ]}
        numberOfItems={2}
      />,
    );

    expect(screen.getByRole('link', { name: 'Polygenic Risk' })).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Clinical Phenotyping' }),
    ).toBeVisible();
  });

  it('renders the number of results', () => {
    render(<InterestGroupsBody {...props} numberOfItems={12} />);

    expect(screen.getByText('12 results found')).toBeVisible();
  });

  it('renders the pagination', () => {
    render(
      <InterestGroupsBody
        {...props}
        numberOfItems={12}
        numberOfPages={2}
        renderPageHref={(index) => `/interest-groups?currentPage=${index}`}
      />,
    );

    expect(screen.getByRole('link', { name: /next page/i })).toHaveAttribute(
      'href',
      '/interest-groups?currentPage=1',
    );
  });

  it('renders the empty state when there are no interest groups', () => {
    render(
      <InterestGroupsBody {...props} interestGroups={[]} numberOfItems={0} />,
    );

    expect(
      screen.getByRole('heading', { name: 'No interest groups available.' }),
    ).toBeVisible();
    expect(
      screen.getByText(
        'When an admin creates an interest group, it will be listed here.',
      ),
    ).toBeVisible();
    expect(screen.queryByText(/results? found/)).not.toBeInTheDocument();
  });

  it('renders the no results message when a search or filter matches nothing', () => {
    render(
      <InterestGroupsBody
        {...props}
        interestGroups={[]}
        numberOfItems={0}
        hasSearchOrFilters
      />,
    );

    expect(screen.getByText('0 results found')).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'No results found' }),
    ).toBeVisible();
    expect(
      screen.getByText(
        'Please double-check your search for any typos or try a different search term.',
      ),
    ).toBeVisible();
    expect(
      screen.queryByText('No interest groups available.'),
    ).not.toBeInTheDocument();
  });
});
