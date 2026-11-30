import EventsPageControls, {
  EventsPageControlsProps,
} from './EventsPageControls';
import EventsPageHeader from './EventsPageHeader';
import PageConstraints from './PageConstraints';

type EventsPageProps = EventsPageControlsProps & {
  children?: React.ReactNode;
};

const EventsPage: React.FC<EventsPageProps> = ({ children, ...props }) => (
  <article>
    <EventsPageHeader searchQuery={props.searchQuery} />
    <PageConstraints width="content" as="main">
      <EventsPageControls {...props} />
      {children}
    </PageConstraints>
  </article>
);

export default EventsPage;
