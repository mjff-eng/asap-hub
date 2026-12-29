import { getEventListOptions, SearchFrame } from '@asap-hub/frontend-utils';
import { gp2 } from '@asap-hub/model';
import { isSelectionKey, SearchAndFilter } from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';
import { useMemo } from 'react';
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

// GP2 launched in 2021
const FIRST_YEAR = 2021;

const EventDirectory: React.FC<EventDirectoryProps> = ({
  currentTime,
  past = false,
  constraint,
  paddingTop,
}) => {
  const { pathname } = useLocation();
  const showInterestGroups = useFlags().isEnabled('GP2_INTEREST_GROUPS');
  const eventTypes = useMemo(
    (): ReadonlyArray<gp2.EventType> =>
      showInterestGroups
        ? [gp2.eventWorkingGroups, gp2.eventInterestGroups, gp2.eventGP2Hub]
        : [gp2.eventWorkingGroups, gp2.eventGP2Hub],
    [showInterestGroups],
  );
  const eventFilters = useMemo(
    () => [
      { title: 'TYPE OF EVENT' },
      ...eventTypes.map((value) => ({ label: value, value })),
    ],
    [eventTypes],
  );
  const {
    searchQuery,
    debouncedSearchQuery,
    setSearchQuery,
    filters,
    toggleFilter,
    updateFilters,
  } = useSearch(['eventType', 'filter']);

  const eventType = filters.eventType?.filter((type) =>
    eventTypes.includes(type),
  );
  const filterSet = new Set<string>(eventType);
  const onChangeFilter = (filter: string) => {
    toggleFilter(filter, 'eventType');
  };
  const monthFilter = new Set(filters.filter?.filter(isSelectionKey));

  const eventsPerMonth = useEventMonthCounts({
    options: {
      ...getEventListOptions<gp2.EventConstraint>(currentTime, {
        past: true,
        searchQuery: debouncedSearchQuery,
        constraint,
      }),
      eventType,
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
                    eventType,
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
          eventType={eventType}
          filters={past ? monthFilter : undefined}
          showOnlineEventsNotice={!past}
        />
      </SearchFrame>
    </>
  );
};

export default EventDirectory;
