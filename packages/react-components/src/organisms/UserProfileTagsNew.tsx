import { css } from '@emotion/react';
import { UserResponse } from '@asap-hub/model';
import { useUserProfileContext } from '@asap-hub/react-context';

import { Card, Headline3, Link } from '../atoms';
import { editSquareIcon, eyeOffIcon } from '../icons';
import { TagList } from '../molecules';
import { rem } from '../pixels';
import {
  bodyTextStyles,
  cardContentStyles,
  cardHeaderStyles,
  emptyStateTextStyles,
} from './shared-user-profile-card-styles';

const styles = {
  hiddenState: css(emptyStateTextStyles, {
    display: 'flex',
    alignItems: 'center',
    gap: rem(8),
    '& > svg': { flexShrink: 0 },
  }),
};

type Props = Pick<UserResponse, 'tags'> & {
  readonly editHref?: string;
};

// Shown instead of Expertise and Resources for Team ASAP members. Without
// tags, only the member sees it.
const UserProfileTagsNew: React.FC<Props> = ({ tags = [], editHref }) => {
  const { isOwnProfile } = useUserProfileContext();

  if (!tags.length && !isOwnProfile) {
    return null;
  }

  return (
    <Card padding={false} title="Tags">
      <div css={cardContentStyles}>
        <div css={cardHeaderStyles}>
          <Headline3 styleAsHeading={5}>Tags</Headline3>
          {editHref && (
            <div>
              <Link
                buttonStyle
                small
                noMargin
                href={editHref}
                label="Edit tags"
              >
                {editSquareIcon}
              </Link>
            </div>
          )}
        </div>
        <p css={bodyTextStyles}>
          Explore keywords related to skills, techniques, resources, and tools.
        </p>
        {tags.length > 0 ? (
          <TagList tags={tags.map(({ name }) => name)} />
        ) : (
          <p css={styles.hiddenState}>
            {eyeOffIcon}
            Only you can see this until you add tags.
          </p>
        )}
      </div>
    </Card>
  );
};

export default UserProfileTagsNew;
