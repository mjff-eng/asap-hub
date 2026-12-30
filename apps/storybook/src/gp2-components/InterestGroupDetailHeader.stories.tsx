import { InterestGroupDetailHeader } from '@asap-hub/gp2-components';
import {
  activeInterestGroup,
  emptyInterestGroup,
  inactiveInterestGroup,
} from './interest-group-detail';

export default {
  title: 'GP2 / Organisms / Interest Group / Detail Header',
  component: InterestGroupDetailHeader,
};

export const Active = () => (
  <InterestGroupDetailHeader
    {...activeInterestGroup}
    upcomingTotal={3}
    pastTotal={12}
  />
);
export const Inactive = () => (
  <InterestGroupDetailHeader
    {...inactiveInterestGroup}
    upcomingTotal={0}
    pastTotal={4}
  />
);
export const WithoutDrive = () => (
  <InterestGroupDetailHeader
    {...emptyInterestGroup}
    upcomingTotal={0}
    pastTotal={0}
  />
);
