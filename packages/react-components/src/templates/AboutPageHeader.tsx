import { isEnabled } from '@asap-hub/flags';
import { about } from '@asap-hub/routing';

import { TabLink } from '../atoms';
import TabNav from '../molecules/TabNav';
import PageHeader from './PageHeader';

const AboutPageHeader: React.FC = () => {
  const showTabs = isEnabled('ABOUT_ASAP_TABS');
  return (
    <PageHeader
      width="content"
      title="About ASAP"
      description={
        showTabs
          ? 'Background on the initiative, its structure, and the teams behind it.'
          : 'Find out more about the ASAP team, the Hub and the Scientific Advisory Board.'
      }
      nav={
        showTabs && (
          <TabNav>
            <TabLink href={about({}).initiative({}).$}>The initiative</TabLink>
            <TabLink href={about({}).whosInvolved({}).$}>
              Who's involved
            </TabLink>
          </TabNav>
        )
      }
    />
  );
};

export default AboutPageHeader;
