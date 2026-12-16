import { getEventListOptions, SearchFrame } from '@asap-hub/frontend-utils';
import { gp2 } from '@asap-hub/model';
import { SearchAndFilter } from '@asap-hub/react-components';
import { useLocation } from 'react-router';
import { useSearch } from '../hooks/search';

import EventsList from './EventsList';
import { useEventMonthCounts } from './state';

type EventDirectoryProps = {
  readonly currentTime: Date;
  readonly past?: boolean;
  constraint?: gp2.EventConstraint;
  paddingTop?: number;
};

const eventFilters = [
  { title: 'TYPE OF EVENT' },
  ...[gp2.eventWorkingGroups, gp2.eventGP2Hub].map(
    (value) => ({ label: value, value }),
  ),
];

// GP2 launched in 2021
const FIRST_YEAR = 2021;

const EventDirectory: React.FC<EventDirectoryProps> = ({
  currentTime,
  past = false,
  constraint,
  paddingTop,
}) => {
  const { pathname } = useLocation();
  const {
    searchQuery,
    debouncedSearchQuery,
    setSearchQuery,
    filters,
    toggleFilter,
    updateFilters,
  } = useSearch(['eventType', 'filter']);

  const filterSet = new Set<string>(filters.eventType);
  const onChangeFilter = (filter: string) => {
    toggleFilter(filter, 'eventType');
  };
  const monthFilter = new Set(filters.filter);

  const eventsPerMonth = useEventMonthCounts({
    options: {
      ...getEventListOptions<gp2.EventConstraint>(currentTime, {
        past: true,
        searchQuery: debouncedSearchQuery,
        constraint,
      }),
      eventType: filters.eventType,
    },
    enabled: past,
  });

  return (
    <>
      <SearchAndFilter
        searchQuery={searchQuery}
        filterOptions={eventFilters}
        filters={filterSet}
        onChangeFilter={onChangeFilter}
        searchPlaceholder="Enter event name, working group or project name..."
        filterButtonText="Filter"
        onChangeSearch={setSearchQuery}
        monthFilter={
          past
            ? {
                firstYear: FIRST_YEAR,
                eventsPerMonth,
                selection: monthFilter,
                onChange: (selection) =>
                  updateFilters(pathname, {
                    ...filters,
                    filter: [...selection],
                  }),
              }
            : undefined
        }
      />
      <SearchFrame title={`${past ? 'Past' : 'Upcoming'} Events`}>
        <EventsList
          currentTime={currentTime}
          past={past}
          constraint={constraint}
          searchQuery={debouncedSearchQuery}
          paddingTop={paddingTop}
          eventType={filters.eventType}
          filters={past ? monthFilter : undefined}
        />
      </SearchFrame>
    </>
  );
};

export default EventDirectory;
