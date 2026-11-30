import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { StaticRouter } from 'react-router';

import { WorkingGroupNetwork } from '@asap-hub/gp2-components';

export default {
  title: 'GP2 / Organisms /Working Group / Network ',
  component: WorkingGroupNetwork,
  decorators: [
    (story: () => React.ReactNode) => (
      <StaticRouter location="/">{story()}</StaticRouter>
    ),
  ],
};

const props = {
  workingGroupNetwork: {
    total: 1,
    items: [
      {
        role: 'operational' as const,
        workingGroups: gp2Fixtures.createListWorkingGroupResponse(3).items,
      },
    ],
  },
  role: 'operational' as const,
};

export const Normal = () => <WorkingGroupNetwork {...props} />;
