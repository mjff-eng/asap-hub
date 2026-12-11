import { UserInterestGroupsMembershipCard } from '@asap-hub/react-components';
import { UserResponse } from '@asap-hub/model';

import { useUserInterestGroupsById } from './state';

const InterestGroupsMembershipCard: React.FC<{
  user: Pick<UserResponse, 'id' | 'alumniSinceDate'>;
}> = ({ user }) => {
  const interestGroups = useUserInterestGroupsById(user.id);

  if (interestGroups === 'noSuchUser') {
    throw new Error(
      `Failed to fetch groups for user with id ${user.id}. User does not exist.`,
    );
  }

  return (
    <UserInterestGroupsMembershipCard
      interestGroups={interestGroups.items}
      userId={user.id}
      userAlumni={!!user.alumniSinceDate}
    />
  );
};

export default InterestGroupsMembershipCard;
