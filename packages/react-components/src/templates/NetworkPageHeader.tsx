import { network } from '@asap-hub/routing';

import { TabLink } from '../atoms';
import { TabNav } from '../molecules';
import {
  UserIcon,
  InterestGroupsIcon,
  WorkingGroupsIcon,
  DiscoveryTeamIcon,
  ResourceTeamIcon,
} from '../icons';
import { queryParamString } from '../routing';
import PageHeader from './PageHeader';

type NetworkPageHeaderProps = {
  searchQuery: string;
};

const NetworkPageHeader: React.FC<NetworkPageHeaderProps> = ({
  searchQuery,
}) => (
  <PageHeader
    width="content"
    title="Network"
    description="Explore the ASAP Network and collaborate!"
    nav={
      <TabNav>
        <TabLink
          href={network({}).users({}).$ + queryParamString(searchQuery)}
          Icon={UserIcon}
        >
          People
        </TabLink>
        <TabLink
          href={
            network({}).discoveryTeams({}).$ + queryParamString(searchQuery)
          }
          Icon={DiscoveryTeamIcon}
        >
          Discovery Teams
        </TabLink>
        <TabLink
          href={network({}).resourceTeams({}).$ + queryParamString(searchQuery)}
          Icon={ResourceTeamIcon}
        >
          Resource Teams
        </TabLink>
        <TabLink
          href={
            network({}).interestGroups({}).$ + queryParamString(searchQuery)
          }
          Icon={InterestGroupsIcon}
        >
          Interest Groups
        </TabLink>
        <TabLink
          href={network({}).workingGroups({}).$ + queryParamString(searchQuery)}
          Icon={WorkingGroupsIcon}
        >
          Working Groups
        </TabLink>
      </TabNav>
    }
  />
);

export default NetworkPageHeader;
