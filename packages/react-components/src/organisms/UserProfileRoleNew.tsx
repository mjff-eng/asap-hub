import { css } from '@emotion/react';
import { UserResponse, UserTeamAsapArea } from '@asap-hub/model';

import { Card, Headline3, Link } from '../atoms';
import { colour } from '../colors';
import { editSquareIcon } from '../icons';
import { rem } from '../pixels';
import {
  bodyTextStyles,
  cardContentLayoutStyles,
  cardHeaderStyles,
  emptyStateTextStyles,
} from './shared-user-profile-card-styles';
import UserProfileTeamAsapAreas from './UserProfileTeamAsapAreas';

const fieldStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
});

const fieldTitleStyles = css({
  margin: 0,
  fontWeight: 'bold',
  color: colour.foreground.primary,
});

type Props = Pick<
  UserResponse,
  | 'firstName'
  | 'role'
  | 'responsibilities'
  | 'researchInterests'
  | 'reachOut'
  | 'alumniSinceDate'
> & {
  readonly editHref?: string;
  readonly teamAsapAreas?: ReadonlyArray<UserTeamAsapArea>;
};

const UserProfileRoleNew: React.FC<Props> = ({
  firstName,
  role,
  responsibilities,
  researchInterests,
  reachOut,
  alumniSinceDate,
  editHref,
  teamAsapAreas = [],
}) => {
  const title = alumniSinceDate ? 'Former Role' : 'Role';
  const fields = [
    { title: 'Responsibilities', text: responsibilities },
    {
      title: 'Research Interest',
      text: role !== 'Staff' ? researchInterests : undefined,
    },
    {
      title: `Reach out to ${firstName} for help with...`,
      text: role === 'Staff' ? reachOut : undefined,
    },
  ].filter(({ text }) => text);

  return (
    <Card title={title}>
      <div css={cardContentLayoutStyles}>
        <div css={cardHeaderStyles}>
          <Headline3 styleAsHeading={5}>{title}</Headline3>
          {editHref && (
            <div>
              <Link
                buttonStyle
                small
                noMargin
                href={editHref}
                label="Edit role"
              >
                {editSquareIcon}
              </Link>
            </div>
          )}
        </div>
        {teamAsapAreas.length > 0 && (
          <UserProfileTeamAsapAreas
            firstName={firstName}
            areas={teamAsapAreas}
          />
        )}
        {fields.length ? (
          fields.map((field) => (
            <div key={field.title} css={fieldStyles}>
              <p css={fieldTitleStyles}>{field.title}</p>
              <p css={bodyTextStyles}>{field.text}</p>
            </div>
          ))
        ) : (
          <p css={emptyStateTextStyles}>No role details yet.</p>
        )}
      </div>
    </Card>
  );
};

export default UserProfileRoleNew;
