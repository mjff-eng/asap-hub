import { events } from '@asap-hub/routing';
import { TabLink } from '../atoms';
import { TabNav } from '../molecules';
import { queryParamString } from '../routing';
import PageHeader from './PageHeader';

type EventsPageHeaderProps = {
  searchQuery?: string;
};
const EventsPageHeader: React.FC<EventsPageHeaderProps> = ({ searchQuery }) => (
  <PageHeader
    width="content"
    title="Calendar & Events"
    description="Find out about upcoming events from ASAP and Groups. You can easily add specific calendars to your own Google Calendar to easily stay updated."
    nav={
      <TabNav>
        <TabLink
          href={events({}).upcoming({}).$ + queryParamString(searchQuery)}
        >
          Upcoming Events
        </TabLink>
        <TabLink href={events({}).past({}).$ + queryParamString(searchQuery)}>
          Past Events
        </TabLink>
        <TabLink href={events({}).calendar({}).$}>
          Subscribe to Calendars
        </TabLink>
      </TabNav>
    }
  />
);

export default EventsPageHeader;
