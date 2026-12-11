import { Frame } from '@asap-hub/frontend-utils';
import { UserResponse } from '@asap-hub/model';
import { UserProfileMemberships } from '@asap-hub/react-components';

import InterestGroupsMembershipCard from './interest-groups/InterestGroupsMembershipCard';

type MembershipsProps = {
  user: UserResponse;
};

const Memberships: React.FC<MembershipsProps> = ({ user }) => (
  <UserProfileMemberships
    {...user}
    interestGroupsCard={
      <Frame title={null} fallback={null}>
        <InterestGroupsMembershipCard user={user} />
      </Frame>
    }
  />
);

export default Memberships;
