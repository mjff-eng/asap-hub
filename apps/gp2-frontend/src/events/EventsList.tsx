import { getEventListOptions } from '@asap-hub/frontend-utils';
import {
  EmptyState,
  EventOwner,
  IconWithLabel,
  noEventCalendarIcon,
  speakerIcon,
} from '@asap-hub/gp2-components';
import { gp2 } from '@asap-hub/model';
import {
  calendarAddIcon,
  CalendarLink,
  EventsList as EventsListTemplate,
  Paragraph,
  utils,
} from '@asap-hub/react-components';

import { usePagination, usePaginationParams } from '../hooks/pagination';
import { useEvents } from './state';

export type EventListProps = {
  readonly currentTime: Date;
  readonly past?: boolean;
  constraint?: gp2.EventConstraint;
  paddingTop?: number;
  eventType?: gp2.EventType[];
  searchQuery?: string;
  filters?: Set<string>;
  showOnlineEventsNotice?: boolean;
  subscribeCalendarId?: string;
};

export const eventMapper = ({
  speakers,
  project,
  workingGroup,
  interestGroup,
  ...event
}: gp2.EventResponse) => ({
  ...event,
  tags: event.tags.map(({ name }) => name),
  eventSpeakers: (
    <IconWithLabel icon={speakerIcon}>
      <Paragraph noMargin accent="tertiary">
        {utils.getCounterString(speakers.length, 'Speaker')}
      </Paragraph>
    </IconWithLabel>
  ),
  eventOwner: (
    <EventOwner
      project={project}
      workingGroup={workingGroup}
      interestGroup={interestGroup}
    />
  ),
});

const eventEmptyStateText = {
  eventPage: {
    past: {
      title: 'No past events available.',
      description:
        'When a working group, project or GP2 hub event finishes, it will be displayed here.',
    },
    upcoming: {
      title: 'No upcoming events available.',
      description:
        'When a working group, project or the GP2 hub creates an event it will be listed here.',
    },
  },
  userPage: {
    past: {
      title: 'No past events available.',
      description: 'It looks like this user hasn’t spoken at any events.',
    },
    upcoming: {
      title: 'No upcoming events available.',
      description: 'It looks like this user will not speak at any events.',
    },
  },
  interestGroupPage: {
    past: {
      title: 'No past events',
      description: "Past events will appear here once they've taken place.",
    },
    upcoming: {
      title: 'No upcoming events',
      description: "Upcoming events will appear here once they're scheduled.",
    },
  },
  projectAndWorkingGroupPage: {
    past: {
      title: 'No past events available.',
      description: 'When an event has happened, it will be displayed here.',
    },
    upcoming: {
      title: 'No upcoming events available.',
      description: 'When a new event is available, it will be displayed here.',
    },
  },
};

const setStateInformation = (constraint: gp2.EventConstraint) => {
  if ('userId' in constraint) {
    return eventEmptyStateText.userPage;
  }
  if ('interestGroupId' in constraint) {
    return eventEmptyStateText.interestGroupPage;
  }
  return eventEmptyStateText.projectAndWorkingGroupPage;
};

const EventList: React.FC<EventListProps> = ({
  searchQuery = '',
  currentTime,
  past = false,
  constraint,
  paddingTop = 48,
  eventType,
  filters,
  showOnlineEventsNotice,
  subscribeCalendarId,
}) => {
  const { currentPage, pageSize } = usePaginationParams();

  const { items, total } = useEvents({
    ...getEventListOptions<gp2.EventConstraint>(currentTime, {
      searchQuery,
      past,
      currentPage,
      pageSize,
      constraint,
      filters,
    }),
    eventType,
  });

  const stateInformation = constraint
    ? setStateInformation(constraint)
    : eventEmptyStateText.eventPage;

  const { title, description } = past
    ? stateInformation.past
    : stateInformation.upcoming;

  const { numberOfPages, renderPageHref } = usePagination(total, pageSize);
  return (
    <>
      {total ? (
        <EventsListTemplate
          currentPageIndex={currentPage}
          numberOfItems={total}
          renderPageHref={renderPageHref}
          numberOfPages={numberOfPages}
          events={items.map(eventMapper)}
          showOnlineEventsNotice={showOnlineEventsNotice}
          noticeAction={
            subscribeCalendarId && (
              <CalendarLink
                id={subscribeCalendarId}
                icon={calendarAddIcon}
                primary
                noMargin
              >
                Subscribe calendar
              </CalendarLink>
            )
          }
        />
      ) : (
        <EmptyState
          icon={noEventCalendarIcon}
          {...{ title, description, paddingTop }}
        />
      )}
    </>
  );
};

export default EventList;
