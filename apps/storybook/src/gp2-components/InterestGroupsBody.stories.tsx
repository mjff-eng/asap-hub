import { InterestGroupsBody } from '@asap-hub/gp2-components';
import { interestGroups } from './interest-groups';

export default {
  title: 'GP2 / Organisms / Interest Group / Body',
  component: InterestGroupsBody,
};

const props = {
  numberOfPages: 2,
  currentPageIndex: 0,
  renderPageHref: (index: number) => `#${index}`,
};

export const Normal = () => (
  <InterestGroupsBody
    {...props}
    interestGroups={interestGroups}
    numberOfItems={12}
  />
);

export const Empty = () => (
  <InterestGroupsBody
    {...props}
    numberOfPages={1}
    interestGroups={[]}
    numberOfItems={0}
  />
);
