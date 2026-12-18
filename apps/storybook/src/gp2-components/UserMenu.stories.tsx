import { UserMenu } from '@asap-hub/gp2-components';
import { ComponentProps } from 'react';
import { StaticRouter } from 'react-router';

export default {
  title: 'GP2 / Molecules / User Directory / Menu',
  component: UserMenu,
  decorators: [
    (Story: React.FC) => (
      <StaticRouter location="/">
        <Story />
      </StaticRouter>
    ),
  ],
};

const props: ComponentProps<typeof UserMenu> = {
  closeUserMenu: () => {},
  userId: '1',
  projects: [],
  workingGroups: [],
  interestGroups: [],
};

export const Normal = () => <UserMenu {...props} />;

export const WithGroupsAndProjects = () => (
  <UserMenu
    {...props}
    workingGroups={[
      { id: 'wg-1', title: 'Steering Committee', role: 'Lead', members: [] },
      {
        id: 'wg-2',
        title: 'Complex Disease - Data Analysis and Harmonisation',
        role: 'Working group member',
        members: [],
      },
    ]}
    interestGroups={[
      { id: 'ig-1', title: 'Genetics', active: true, role: 'Chair' },
    ]}
    projects={[
      {
        id: 'p-1',
        title: 'A very long project title that wraps onto a second line',
        status: 'Active',
        members: [],
      },
    ]}
  />
);
