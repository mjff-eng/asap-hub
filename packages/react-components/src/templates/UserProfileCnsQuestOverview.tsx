import { css } from '@emotion/react';
import { UserResponse } from '@asap-hub/model';

import { UserProfileBiographyNew, UserProfileCnsQuestCard } from '../organisms';
import { pageSectionGap } from '../layout';

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: pageSectionGap,
});

type Props = Pick<UserResponse, 'biography'> & {
  readonly editBiographyHref?: string;
};

const UserProfileCnsQuestOverview: React.FC<Props> = ({
  biography,
  editBiographyHref,
}) => (
  <div css={containerStyles}>
    <UserProfileBiographyNew
      biography={biography}
      questions={[]}
      editHref={editBiographyHref}
    />
    <UserProfileCnsQuestCard />
  </div>
);

export default UserProfileCnsQuestOverview;
