import { pixels } from '@asap-hub/react-components';
import DashboardHeader from '../organisms/DashboardHeader';
import { layoutWithHeaderStyles, mainStyles } from '../layout';

import PageNotifications from './PageNotifications';

const { rem } = pixels;

const Dashboard: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <PageNotifications page="dashboard">
    {(notification) => (
      <article
        css={[
          layoutWithHeaderStyles,
          notification ? { position: 'relative', marginTop: rem(48) } : {},
        ]}
      >
        <DashboardHeader />
        <main css={mainStyles}>{children}</main>
      </article>
    )}
  </PageNotifications>
);
export default Dashboard;
