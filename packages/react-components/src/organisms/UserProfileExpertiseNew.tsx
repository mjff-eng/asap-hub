import { UserResponse } from '@asap-hub/model';

import { Card, Headline3, Link } from '../atoms';
import { editSquareIcon } from '../icons';
import { ExpandableText, TagList } from '../molecules';
import {
  bodyTextStyles,
  cardContentStyles,
  cardHeaderStyles,
  cardSectionStyles,
  emptyStateTextStyles,
} from './shared-user-profile-card-styles';

type Props = Pick<UserResponse, 'expertiseAndResourceDescription' | 'tags'> & {
  readonly editHref?: string;
};

const UserProfileExpertiseNew: React.FC<Props> = ({
  expertiseAndResourceDescription,
  tags = [],
  editHref,
}) => (
  <Card padding={false} title="Expertise and Resources">
    <div css={cardContentStyles}>
      <div css={cardHeaderStyles}>
        <Headline3 styleAsHeading={5}>Expertise and Resources</Headline3>
        {editHref && (
          <div>
            <Link
              buttonStyle
              small
              noMargin
              href={editHref}
              label="Edit expertise and resources"
            >
              {editSquareIcon}
            </Link>
          </div>
        )}
      </div>
      {expertiseAndResourceDescription ? (
        <ExpandableText variant="arrow">
          <p css={bodyTextStyles}>{expertiseAndResourceDescription}</p>
        </ExpandableText>
      ) : (
        <p css={emptyStateTextStyles}>No expertise and resources yet.</p>
      )}
    </div>
    {tags.length > 0 && (
      <div css={[cardSectionStyles, cardContentStyles]}>
        <Headline3 styleAsHeading={5}>Tags</Headline3>
        <p css={bodyTextStyles}>
          Explore keywords related to skills, techniques, resources, and tools.
        </p>
        <TagList tags={tags.map(({ name }) => name)} />
      </div>
    )}
  </Card>
);

export default UserProfileExpertiseNew;
