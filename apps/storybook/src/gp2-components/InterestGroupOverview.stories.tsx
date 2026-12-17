import { InterestGroupOverview } from '@asap-hub/gp2-components';
import {
  activeInterestGroup,
  emptyInterestGroup,
  inactiveInterestGroup,
} from './interest-group-detail';

export default {
  title: 'GP2 / Templates / Interest Groups / Overview',
  component: InterestGroupOverview,
};

export const Active = () => <InterestGroupOverview {...activeInterestGroup} />;
export const Inactive = () => (
  <InterestGroupOverview {...inactiveInterestGroup} />
);
export const Empty = () => <InterestGroupOverview {...emptyInterestGroup} />;
