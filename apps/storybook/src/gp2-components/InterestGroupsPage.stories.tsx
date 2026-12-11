import {
  InterestGroupsBody,
  InterestGroupsPage,
} from '@asap-hub/gp2-components';
import { interestGroups } from './interest-groups';

export default {
  title: 'GP2 / Templates / Interest Groups / Page',
  component: InterestGroupsPage,
};

const props = {
  numberOfPages: 1,
  currentPageIndex: 0,
  renderPageHref: (index: number) => `#${index}`,
};

export const Normal = () => (
  <InterestGroupsPage>
    <InterestGroupsBody
      {...props}
      interestGroups={interestGroups}
      numberOfItems={interestGroups.length}
    />
  </InterestGroupsPage>
);

export const Empty = () => (
  <InterestGroupsPage>
    <InterestGroupsBody {...props} interestGroups={[]} numberOfItems={0} />
  </InterestGroupsPage>
);
