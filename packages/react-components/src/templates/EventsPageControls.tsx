import { css } from '@emotion/react';
import { ComponentProps, useState } from 'react';
import { SearchField } from '../molecules';
import {
  EventMonthFilter,
  EventMonthFilterSelection,
  EventSearch,
} from '../organisms';
import { rem } from '../pixels';
import { pageContentControlsStyles } from '../layout';

const searchRowStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  '> :first-of-type': { flex: 1 },
});

const yearOf = (month: string) => Number(month.slice(0, 4));

// The hub launched in 2020
const FIRST_YEAR = 2020;

export type EventsPageControlsProps = Omit<
  ComponentProps<typeof EventSearch>,
  'children'
> & {
  monthCounts?: Readonly<Record<string, number>>;
  monthFilter?: EventMonthFilterSelection;
  onChangeMonthFilter?: (selection: EventMonthFilterSelection) => void;
};

/**
 * The search and month filter above a list of events. Renders nothing without
 * a search query, as in the calendars tab.
 */
const EventsPageControls: React.FC<EventsPageControlsProps> = ({
  searchQuery,
  onChangeSearchQuery,
  monthCounts = {},
  monthFilter = new Set(),
  onChangeMonthFilter,
}) => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);

  // Events per year since the first year (2020), e.g. { 2020: 0, …, 2026: 27 }
  const yearCounts = Object.entries(monthCounts).reduce<Record<number, number>>(
    (counts, [month, count]) => ({
      ...counts,
      [yearOf(month)]: (counts[yearOf(month)] ?? 0) + count,
    }),
    Object.fromEntries(
      Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, i) => [
        FIRST_YEAR + i,
        0,
      ]),
    ),
  );

  // Events per month in the selected year, by month index, e.g. { 0: 7, 3: 10 }
  const monthCountsInYear = Object.fromEntries(
    Object.entries(monthCounts)
      .filter(([month]) => yearOf(month) === year)
      .map(([month, count]) => [Number(month.slice(5, 7)) - 1, count]),
  );

  if (searchQuery === undefined) {
    return null;
  }

  return (
    <div css={pageContentControlsStyles}>
      <div role="search" css={searchRowStyles}>
        <SearchField
          placeholder="Search by topic, presenting team, …"
          value={searchQuery}
          onChange={onChangeSearchQuery}
        />
        {onChangeMonthFilter && (
          <EventMonthFilter
            year={year}
            yearCounts={yearCounts}
            monthCounts={monthCountsInYear}
            selection={monthFilter}
            onChangeYear={setYear}
            onChangeSelection={onChangeMonthFilter}
          />
        )}
      </div>
    </div>
  );
};

export default EventsPageControls;
