import { InterestGroupCard } from '@asap-hub/gp2-components';
import {
  activeGroup,
  inactiveGroup,
  inactiveLeaderGroup,
  shortDescriptionGroup,
} from './interest-groups';

export default {
  title: 'GP2 / Organisms / Interest Group / Card',
  component: InterestGroupCard,
};

export const Active = () => <InterestGroupCard {...activeGroup} />;
export const ShortDescription = () => (
  <InterestGroupCard {...shortDescriptionGroup} />
);
export const InactiveLeaderHidden = () => (
  <InterestGroupCard {...inactiveLeaderGroup} />
);
export const Inactive = () => <InterestGroupCard {...inactiveGroup} />;
