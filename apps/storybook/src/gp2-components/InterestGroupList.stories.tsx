import { InterestGroupList } from '@asap-hub/gp2-components';
import { interestGroups } from './interest-groups';

export default {
  title: 'GP2 / Organisms / Interest Group / List',
  component: InterestGroupList,
};

export const Normal = () => (
  <InterestGroupList interestGroups={interestGroups} />
);
