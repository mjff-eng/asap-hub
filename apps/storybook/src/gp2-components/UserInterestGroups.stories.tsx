import { UserInterestGroups } from '@asap-hub/gp2-components';
import { gp2 } from '@asap-hub/model';

export default {
  title: 'GP2 / Organisms / User Directory / User Interest Groups',
  component: UserInterestGroups,
};

const interestGroups: gp2.UserResponse['interestGroups'] = [
  { id: 'ig-1', title: 'Interest Group 1', active: true, role: 'Chair' },
  {
    id: 'ig-2',
    title: 'Interest Group 2',
    active: true,
    role: 'Project Manager',
  },
  {
    id: 'ig-3',
    title: 'Interest Group 3',
    active: true,
    role: 'Chair',
    inactiveSinceDate: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'ig-4',
    title: 'Interest Group 4',
    active: false,
    role: 'Project Manager',
  },
];

export const Normal = () => (
  <UserInterestGroups interestGroups={interestGroups} />
);

export const Empty = () => <UserInterestGroups interestGroups={[]} />;
