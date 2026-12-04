import { useContext } from 'react';
import { css } from '@emotion/react';
import { UserProfileContext } from '@asap-hub/react-context';

import { Card, Headline2, Paragraph, Link } from '../atoms';
import { docsIcon } from '../icons';
import { mediaBelow } from '../layout';
import UserProfilePlaceholderCard from './UserProfilePlaceholderCard';

const stretchOnMobile = css({
  display: 'flex',
  [mediaBelow.tablet]: {
    flexDirection: 'column',
  },
});

type UserProfileBiographyProps = {
  readonly biography?: string;
  readonly biosketch?: string;
};
const UserProfileBiography: React.FC<UserProfileBiographyProps> = ({
  biography,
  biosketch,
}) => {
  const { isOwnProfile } = useContext(UserProfileContext);
  return biography || isOwnProfile ? (
    <Card>
      <div
        css={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Headline2 legacyMargin styleAsHeading={5}>
          Biography
        </Headline2>
        {biography ? (
          <Paragraph accent="tertiary">{biography}</Paragraph>
        ) : (
          <UserProfilePlaceholderCard title="What’s your story?">
            Complement your profile with a biography. You may summarize your
            background and highlight any past achievements.
          </UserProfilePlaceholderCard>
        )}
        {biosketch && (
          <div css={stretchOnMobile}>
            <Link buttonStyle href={biosketch}>
              {docsIcon}
              View Biosketch
            </Link>
          </div>
        )}
      </div>
    </Card>
  ) : null;
};

export default UserProfileBiography;
