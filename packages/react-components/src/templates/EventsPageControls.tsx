import { css } from '@emotion/react';
import { ComponentProps, useState } from 'react';
import { SearchField } from '../molecules';
import {
  EventMonthFilter,
  EventMonthFilterSelection,
  EventSearch,
  getEventMonthFilterCounts,
} from '../organisms';
import { rem } from '../pixels';
import { pageContentControlsStyles } from '../layout';

const searchRowStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  '> :first-of-type': { flex: 1 },
});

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
  const [year, setYear] = useState(new Date().getFullYear());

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
            {...getEventMonthFilterCounts(monthCounts, year, FIRST_YEAR)}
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
