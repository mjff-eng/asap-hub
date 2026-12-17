import {
  InterestGroupDetailPage,
  InterestGroupOverview,
} from '@asap-hub/gp2-components';
import { NotFoundPage } from '@asap-hub/react-components';
import { gp2 as gp2Routing, useRouteParams } from '@asap-hub/routing';
import { FC } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import Frame from '../Frame';
import { useInterestGroupById } from './state';

const InterestGroupDetail: FC<Record<string, never>> = () => {
  const { interestGroupId } = useRouteParams(
    gp2Routing.interestGroups({}).interestGroup,
  );
  const interestGroup = useInterestGroupById(interestGroupId);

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
          index
          element={<Navigate to={interestGroupRoute.overview({}).$} replace />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </InterestGroupDetailPage>
  );
};

export default InterestGroupDetail;
