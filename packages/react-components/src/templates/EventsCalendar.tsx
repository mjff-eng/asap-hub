import { css } from '@emotion/react';
import { BasicCalendarResponse } from '@asap-hub/model';

import { GoogleCalendar } from '../organisms';
import { pageSectionGap } from '../layout';

const containerStyles = css({
  display: 'grid',
  gridRowGap: pageSectionGap,
});

type EventsCalendarPageProps = {
  calendars: ReadonlyArray<BasicCalendarResponse>;
  children?: React.ReactNode;
};

const EventsCalendarPage: React.FC<EventsCalendarPageProps> = ({
  calendars,
  children,
}) => (
  <div css={containerStyles}>
    <GoogleCalendar calendars={calendars} />
    {children}
  </div>
);

export default EventsCalendarPage;
