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
  <InterestGroupDetailHeader {...activeInterestGroup} />
);
export const Inactive = () => (
  <InterestGroupDetailHeader {...inactiveInterestGroup} />
);
export const WithoutDrive = () => (
  <InterestGroupDetailHeader {...emptyInterestGroup} />
);
