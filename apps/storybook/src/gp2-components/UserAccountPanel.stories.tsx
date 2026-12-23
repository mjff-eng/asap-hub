import { UserAccountPanel } from '@asap-hub/gp2-components';
import { ComponentProps } from 'react';
import { StaticRouter } from 'react-router';

export default {
  title: 'GP2 / Organisms / Navigation / User Account Panel',
  component: UserAccountPanel,
  decorators: [
    (Story: React.FC) => (
      <StaticRouter location="/">
        <Story />
      </StaticRouter>
    ),
  ],
};

const props: ComponentProps<typeof UserAccountPanel> = {
  userId: '1',
  onBack: () => {},
  workingGroups: [
    {
      id: 'wg-1',
      title: 'Cohort Integration Working Group',
      role: 'Lead',
      members: [],
    },
    {
      id: 'wg-2',
      title: 'Family Analysis Working Group',
      role: 'Working group member',
      members: [],
    },
  ],
  interestGroups: [
    {
      id: 'ig-1',
      title: 'Lewy Body Disease Genetics Interest Group',
      active: true,
      role: 'Chair',
    },
  ],
  projects: [
    {
      id: 'p-1',
      title:
        'Trial Readiness of GBA1 and LRRK2 Variant Carriers Across Underrepresented Populations',
      status: 'Active',
      members: [],
    },
  ],
};

export const Normal = () => <UserAccountPanel {...props} />;

export const WithoutGroupsOrProjects = () => (
  <UserAccountPanel
    {...props}
    workingGroups={[]}
    interestGroups={[]}
    projects={[]}
  />
);
