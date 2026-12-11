import { css } from '@emotion/react';
import { getUserAwards, UserResponse } from '@asap-hub/model';
import { useUserProfileContext } from '@asap-hub/react-context';

import {
  UserProfileBadges,
  UserProfileBiographyNew,
  UserProfileExpertiseNew,
  UserProfileRecentWorksNew,
  UserProfileRoleNew,
} from '../organisms';
import { CtaCard } from '../molecules';
import { createMailTo } from '../mail';
import { pageSectionGap } from '../layout';

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: pageSectionGap,
});

type Props = UserResponse & {
  readonly editHrefs?: {
    readonly biography?: string;
    readonly expertiseAndResources?: string;
    readonly role?: string;
  };
};

const UserProfileOverview: React.FC<Props> = ({ editHrefs, ...props }) => {
  const { isOwnProfile } = useUserProfileContext();

  return (
    <div css={containerStyles}>
      <UserProfileBiographyNew
        {...props}
        questions={props.role === 'Staff' ? [] : props.questions}
        editHref={editHrefs?.biography}
      />
      <UserProfileExpertiseNew
        {...props}
        editHref={editHrefs?.expertiseAndResources}
      />
      <UserProfileRoleNew {...props} editHref={editHrefs?.role} />
      <UserProfileBadges badges={getUserAwards(props.teams)} />
      <UserProfileRecentWorksNew {...props} />
      {!isOwnProfile && !props.alumniSinceDate && (
        <CtaCard
          href={createMailTo(props.contactEmail || props.email)}
          buttonText="Contact"
          displayCopy
        >
          <strong>Have additional questions?</strong> <br />
          {props.displayName} is available to help.
        </CtaCard>
      )}
    </div>
  );
};

export default UserProfileOverview;
