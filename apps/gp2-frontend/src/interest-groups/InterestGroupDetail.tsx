import { InterestGroupDetailPage } from '@asap-hub/gp2-components';
import { NotFoundPage } from '@asap-hub/react-components';
import { gp2 as gp2Routing, useRouteParams } from '@asap-hub/routing';
import { FC } from 'react';
import { useInterestGroupById } from './state';

const InterestGroupDetail: FC<Record<string, never>> = () => {
  const { interestGroupId } = useRouteParams(
    gp2Routing.interestGroups({}).interestGroup,
  );
  const interestGroup = useInterestGroupById(interestGroupId);

  if (!interestGroup) {
    return <NotFoundPage />;
  }

  return (
    <InterestGroupDetailPage
      id={interestGroup.id}
      title={interestGroup.title}
      active={interestGroup.active}
      contactEmail={interestGroup.contactEmail}
      googleDrive={interestGroup.googleDrive}
    />
  );
};

export default InterestGroupDetail;
