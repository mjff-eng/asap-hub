import {
  InterestGroupList,
  InterestGroupsPage,
} from '@asap-hub/gp2-components';
import { interestGroups } from './interest-groups';

export default {
  title: 'GP2 / Templates / Interest Groups / Page',
  component: InterestGroupsPage,
};

export const Normal = () => (
  <InterestGroupsPage>
    <InterestGroupList interestGroups={interestGroups} />
  </InterestGroupsPage>
);
