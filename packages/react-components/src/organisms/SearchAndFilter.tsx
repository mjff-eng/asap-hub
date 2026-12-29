import React, { ComponentProps, useState } from 'react';
import { css } from '@emotion/react';

import { SearchField } from '../molecules';
import { colour } from '../colors';
import { rem } from '../pixels';
import { captionRegularStyles } from '../text';
import { noop } from '../utils';
import { CheckboxGroup, Filter } from '.';
import { Option } from '../select';
import { Title } from './CheckboxGroup';
import { FilterProps, useFilterAnalytics } from './Filter';
import EventMonthFilter from './EventMonthFilter';
import {
  EventMonthFilterSelection,
  getEventMonthFilterCounts,
} from './event-month-filter-selection';

const styles = css({
  display: 'grid',
  gridTemplateColumns: 'auto min-content',
  gridColumnGap: rem(18),
  alignItems: 'center',
});

const checkboxGroupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(8),
  p: {
    margin: 0,
  },
  // The group title, the only paragraph that is a direct child
  '> p': {
    ...captionRegularStyles,
    fontWeight: 700,
    color: colour.foreground.primary,
  },
  'input[type="checkbox"]': {
    marginTop: 0,
    marginBottom: 0,
  },
});

type SearchFieldProps = ComponentProps<typeof SearchField>;
interface SearchAndFilterProps<V extends string> {
  readonly filters?: Set<V>;
  readonly onChangeFilter?: (filter: V) => void;
  readonly filterOptions: ReadonlyArray<Option<V> | Title>;
  readonly filterButtonText?: string;

  readonly searchQuery: SearchFieldProps['value'];
  readonly onChangeSearch: SearchFieldProps['onChange'];
  readonly searchPlaceholder: SearchFieldProps['placeholder'];

  readonly monthFilter?: MonthFilter;
}

type MonthFilter = {
  readonly firstYear: number;
  readonly eventsPerMonth: Readonly<Record<string, number>>;
  readonly selection: EventMonthFilterSelection;
  readonly onChange: (selection: EventMonthFilterSelection) => void;
};

function MonthAndCheckboxFilter<V extends string>({
  monthFilter,
  filters = new Set(),
  onChangeFilter,
  filterOptions,
  buttonText,
}: Pick<FilterProps<V>, 'onChangeFilter' | 'filterOptions' | 'buttonText'> & {
  readonly filters?: Set<V>;
  readonly monthFilter: MonthFilter;
}): ReturnType<React.FC> {
  const [year, setYear] = useState(new Date().getFullYear());
  useFilterAnalytics(filters);

  return (
    <EventMonthFilter
      year={year}
      {...getEventMonthFilterCounts(
        monthFilter.eventsPerMonth,
        year,
        monthFilter.firstYear,
      )}
      selection={monthFilter.selection}
      onChangeYear={setYear}
      onChangeSelection={monthFilter.onChange}
      buttonText={buttonText}
      count={monthFilter.selection.size + filters.size}
    >
      <div css={checkboxGroupStyles}>
        <CheckboxGroup<V>
          onChange={onChangeFilter}
          options={filterOptions}
          values={filters}
        />
      </div>
    </EventMonthFilter>
  );
}

export default function SearchAndFilter<V extends string>({
  searchQuery,
  onChangeSearch = noop,
  searchPlaceholder,

  filters,
  onChangeFilter,
  filterOptions,
  filterButtonText,

  monthFilter,
}: SearchAndFilterProps<V>): ReturnType<React.FC> {
  return (
    <div role="search" css={styles}>
      <SearchField
        value={searchQuery}
        placeholder={searchPlaceholder}
        onChange={onChangeSearch}
      />
      {monthFilter ? (
        <MonthAndCheckboxFilter<V>
          monthFilter={monthFilter}
          filters={filters}
          onChangeFilter={onChangeFilter}
          filterOptions={filterOptions}
          buttonText={filterButtonText}
        />
      ) : (
        <Filter<V>
          filters={filters}
          onChangeFilter={onChangeFilter}
          filterOptions={filterOptions}
          buttonText={filterButtonText}
        />
      )}
    </div>
  );
}
