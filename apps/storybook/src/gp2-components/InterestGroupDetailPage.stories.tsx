import {
  InterestGroupDetailPage,
  InterestGroupOverview,
} from '@asap-hub/gp2-components';
import {
  activeInterestGroup,
  inactiveInterestGroup,
} from './interest-group-detail';

export default {
  title: 'GP2 / Templates / Interest Groups / Detail Page',
  component: InterestGroupDetailPage,
};

export const Active = () => (
  <InterestGroupDetailPage
    {...activeInterestGroup}
    upcomingTotal={3}
    pastTotal={12}
  >
    <InterestGroupOverview {...activeInterestGroup} />
  </InterestGroupDetailPage>
);
export const Inactive = () => (
  <InterestGroupDetailPage
    {...inactiveInterestGroup}
    upcomingTotal={0}
    pastTotal={4}
  >
    <InterestGroupOverview {...inactiveInterestGroup} />
  </InterestGroupDetailPage>
);
