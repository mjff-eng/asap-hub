import { ComponentProps } from 'react';
import { isEnabled } from '@asap-hub/flags';

import { getAboutGroup } from '../utils/about-group';
import UserProfileHeader from './UserProfileHeader';
import UserProfileHeaderNew from './UserProfileHeaderNew';
import PageConstraints from './PageConstraints';

type UserProfilePageProps = ComponentProps<typeof UserProfileHeader> & {
  isCnsQuestMember?: boolean;
  isScientificAdvisoryBoardMember?: boolean;
  children: React.ReactNode;
};

const UserProfilePage: React.FC<UserProfilePageProps> = ({
  children,
  isCnsQuestMember,
  isScientificAdvisoryBoardMember,
  ...profile
}) => {
  const aboutGroup = getAboutGroup({
    isCnsQuestMember,
    isScientificAdvisoryBoardMember,
  });

  return (
    <article>
      {aboutGroup ? (
        <UserProfileHeaderNew {...profile} aboutGroup={aboutGroup} />
      ) : isEnabled('NEW_USER_DETAIL_PAGE') ? (
        <UserProfileHeaderNew {...profile} />
      ) : (
        <UserProfileHeader {...profile} />
      )}
      <PageConstraints as="main">{children}</PageConstraints>
    </article>
  );
};

export default UserProfilePage;
