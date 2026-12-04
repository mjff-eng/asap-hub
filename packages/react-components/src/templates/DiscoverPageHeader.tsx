import { discover } from '@asap-hub/routing';

import { TabLink } from '../atoms';
import { TabNav } from '../molecules';
import PageHeader from './PageHeader';

const DiscoverPageHeader: React.FC = () => (
  <PageHeader
    width="content"
    title="Guides &amp; Tutorials"
    description="Guidance and resources about ASAP’s programs and policies."
    nav={
      <TabNav>
        <TabLink href={discover({}).guides({}).$}>Guides</TabLink>
        <TabLink href={discover({}).tutorials({}).$}>Tutorials</TabLink>
      </TabNav>
    }
  />
);

export default DiscoverPageHeader;
