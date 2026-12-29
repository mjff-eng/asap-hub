import { ComponentProps } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SearchAndFilter from '../SearchAndFilter';
import { FILTERS_KEY, FILTER_EVENT } from '../../analytics';
import { noop } from '../../utils';

const props: ComponentProps<typeof SearchAndFilter> = {
  searchQuery: '',
  searchPlaceholder: '',
  onChangeSearch: noop,
  filterOptions: [],
};
it('renders the search and filter controls', () => {
  const { getByRole } = render(<SearchAndFilter {...props} />);
  expect(getByRole('searchbox')).toBeVisible();
  expect(getByRole('button')).toBeVisible();
});

it('passes query correctly', () => {
  const { getByRole } = render(
    <SearchAndFilter {...props} searchQuery="test123" />,
  );
  expect(getByRole('searchbox')).toHaveValue('test123');
});

it('renders a custom filter button label', () => {
  render(<SearchAndFilter {...props} filterButtonText="Filter" />);

  expect(screen.getByRole('button', { name: /filter/i })).toBeVisible();
});

describe('with a month filter', () => {
  const year = new Date().getFullYear();
  const monthFilterProps: NonNullable<
    ComponentProps<typeof SearchAndFilter>['monthFilter']
  > = {
    firstYear: 2021,
    eventsPerMonth: { [`${year}-01`]: 7, '2022-03': 2 },
    selection: new Set(),
    onChange: noop,
  };
  const filterOptions = [
    { title: 'TYPE OF EVENT' },
    { label: 'Projects', value: 'Projects' },
  ];

  it('shows the months and the filter options in one panel', async () => {
    render(
      <SearchAndFilter
        {...props}
        filterOptions={filterOptions}
        monthFilter={monthFilterProps}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /filter/i }));

    expect(screen.getByRole('button', { name: /jan/i })).toHaveTextContent(
      '7 events',
    );
    expect(screen.getByLabelText('Projects')).toBeVisible();
  });

  it('lists the years since the first year', async () => {
    render(<SearchAndFilter {...props} monthFilter={monthFilterProps} />);
    await userEvent.click(screen.getByRole('button', { name: /filter/i }));
    await userEvent.click(
      screen.getByRole('button', { name: `Select year, ${year}` }),
    );

    expect(
      screen.queryByRole('button', { name: /^2020/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^2021/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^2022/ })).toBeEnabled();
  });

  it('changes the selected months and filter options', async () => {
    const onChange = jest.fn();
    const onChangeFilter = jest.fn();
    render(
      <SearchAndFilter
        {...props}
        filterOptions={filterOptions}
        onChangeFilter={onChangeFilter}
        monthFilter={{ ...monthFilterProps, onChange }}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /filter/i }));
    await userEvent.click(screen.getByRole('button', { name: /jan/i }));
    await userEvent.click(screen.getByLabelText('Projects'));

    expect(onChange).toHaveBeenCalledWith(new Set([`${year}-01`]));
    expect(onChangeFilter).toHaveBeenCalledWith('Projects', undefined);
  });

  it('counts the selected months and filter options in the badge', () => {
    render(
      <SearchAndFilter
        {...props}
        filterOptions={filterOptions}
        filters={new Set(['Projects'])}
        monthFilter={{
          ...monthFilterProps,
          selection: new Set([`${year}-01`, '2022']),
        }}
      />,
    );

    expect(screen.getByTestId('filter-count')).toHaveTextContent('3');
  });

  it('counts the selected months without filter options', () => {
    render(
      <SearchAndFilter
        {...props}
        monthFilter={{ ...monthFilterProps, selection: new Set(['2022']) }}
      />,
    );

    expect(screen.getByTestId('filter-count')).toHaveTextContent('1');
  });

  it('pushes the selected filter options to GTM after a debounce', () => {
    jest.useFakeTimers();
    Object.defineProperty(window, 'dataLayer', {
      configurable: true,
      value: [],
    });
    const { rerender } = render(
      <SearchAndFilter {...props} monthFilter={monthFilterProps} />,
    );
    rerender(
      <SearchAndFilter
        {...props}
        filters={new Set(['Projects'])}
        monthFilter={monthFilterProps}
      />,
    );
    act(() => {
      jest.advanceTimersByTime(30 * 1000);
    });

    expect(window.dataLayer?.reduce(Object.assign)).toMatchObject({
      [FILTERS_KEY]: ['Projects'],
      event: FILTER_EVENT,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).dataLayer;
    jest.useRealTimers();
  });
});
