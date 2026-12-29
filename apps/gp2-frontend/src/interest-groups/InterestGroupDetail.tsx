import {
  InterestGroupDetailPage,
  InterestGroupOverview,
} from '@asap-hub/gp2-components';
import { NotFoundPage } from '@asap-hub/react-components';
import { gp2 as gp2Routing, useRouteParams } from '@asap-hub/routing';
import { FC, useMemo } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import EventsList from '../events/EventsList';
import { useUpcomingAndPastEvents } from '../events/state';
import Frame from '../Frame';
import { useInterestGroupById } from './state';

type InterestGroupDetailProps = {
  currentTime: Date;
};

const InterestGroupDetail: FC<InterestGroupDetailProps> = ({ currentTime }) => {
  const { interestGroupId } = useRouteParams(
    gp2Routing.interestGroups({}).interestGroup,
  );
  const interestGroup = useInterestGroupById(interestGroupId);

  const constraint = useMemo(() => ({ interestGroupId }), [interestGroupId]);
  const [upcomingEvents, pastEvents] = useUpcomingAndPastEvents(
    currentTime,
    constraint,
  );

  if (!interestGroup) {
    return <NotFoundPage />;
  }

  const interestGroupRoute = gp2Routing
    .interestGroups({})
    .interestGroup({ interestGroupId });

  return (
    <InterestGroupDetailPage
      id={interestGroup.id}
      title={interestGroup.title}
      active={interestGroup.active}
      contactEmail={interestGroup.contactEmail}
      googleDrive={interestGroup.googleDrive}
      upcomingTotal={upcomingEvents?.total ?? 0}
      pastTotal={pastEvents?.total ?? 0}
    >
      <Routes>
        <Route
          path="overview"
          element={
            <Frame title="Overview">
              <InterestGroupOverview {...interestGroup} />
            </Frame>
          }
        />
        <Route
          path="upcoming"
          element={
            <Frame title="Upcoming Events">
              <EventsList
                constraint={constraint}
                currentTime={currentTime}
                showOnlineEventsNotice
                subscribeCalendarId={interestGroup.calendar?.googleCalendarId}
              />
            </Frame>
          }
        />
        <Route
          path="past"
          element={
            <Frame title="Past Events">
              <EventsList
                constraint={constraint}
                currentTime={currentTime}
                past
              />
            </Frame>
          }
        />
        <Route
          index
          element={<Navigate to={interestGroupRoute.overview({}).$} replace />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </InterestGroupDetailPage>
  );
};

export default InterestGroupDetail;
