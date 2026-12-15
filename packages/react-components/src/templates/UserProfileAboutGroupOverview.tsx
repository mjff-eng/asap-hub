import { css } from '@emotion/react';
import { UserResponse } from '@asap-hub/model';

import {
  UserProfileAboutGroupCard,
  UserProfileBiographyNew,
} from '../organisms';
import { pageSectionGap } from '../layout';
import { AboutGroup } from '../utils/about-group';

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: pageSectionGap,
});

type Props = Pick<UserResponse, 'biography'> & {
  readonly group: AboutGroup;
  readonly editBiographyHref?: string;
};

const UserProfileAboutGroupOverview: React.FC<Props> = ({
  biography,
  group,
  editBiographyHref,
}) => (
  <div css={containerStyles}>
    <UserProfileBiographyNew
      biography={biography}
      questions={[]}
      editHref={editBiographyHref}
    />
    <UserProfileAboutGroupCard group={group} />
  </div>
);

export default UserProfileAboutGroupOverview;
