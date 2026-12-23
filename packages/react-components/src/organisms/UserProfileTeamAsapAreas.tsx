import { css } from '@emotion/react';
import { UserTeamAsapArea } from '@asap-hub/model';
import { about } from '@asap-hub/routing';

import { Link } from '../atoms';
import { colour } from '../colors';
import { arrowRightIcon } from '../icons';
import { cnsQuestBackgroundImage } from '../images';
import { mediaFrom } from '../layout';
import { rem } from '../pixels';
import { bodyTextStyles } from './shared-user-profile-card-styles';

const styles = {
  container: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
    padding: rem(16),
    borderRadius: rem(8),
    background: `url(${cnsQuestBackgroundImage}) ${colour.background.secondary} right center / cover no-repeat`,
  }),
  heading: css({
    margin: 0,
    fontWeight: 'bold',
    color: colour.foreground.primary,
  }),
  objectives: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(8),
  }),
  links: css({
    display: 'grid',
    gap: rem(8),
    // Doubled class to beat the button's own :has() padding.
    '&& > a': {
      paddingLeft: rem(12),
      paddingRight: rem(12),
      '> span + svg': { marginLeft: rem(8) },
    },
    [mediaFrom.tablet]: {
      display: 'flex',
      flexWrap: 'wrap',
      columnGap: rem(16),
      // Buttons grow by default; hug the label instead.
      '> a': { flexGrow: 0 },
    },
  }),
  desktopOnly: css({
    display: 'none',
    [mediaFrom.tablet]: {
      display: 'inline',
    },
  }),
};

const listNames = (names: ReadonlyArray<string>) =>
  names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
    : names[0];

type UserProfileTeamAsapAreasProps = {
  readonly firstName: string;
  readonly areas: ReadonlyArray<UserTeamAsapArea>;
};

const UserProfileTeamAsapAreas: React.FC<UserProfileTeamAsapAreasProps> = ({
  firstName,
  areas,
}) => {
  const hasManyAreas = areas.length > 1;

  return (
    <div css={styles.container}>
      <p css={styles.heading}>
        {firstName} works in {listNames(areas.map(({ name }) => name))},{' '}
        {hasManyAreas ? 'areas' : 'an area'} within Team ASAP
      </p>
      <div css={styles.objectives}>
        {areas.map(
          ({ id, objective }) =>
            objective && (
              <p key={id} css={bodyTextStyles}>
                {objective}
              </p>
            ),
        )}
      </div>
      <div css={styles.links}>
        {areas.map(({ id, name }) => (
          <Link
            key={id}
            buttonStyle
            small
            noMargin
            href={`${about({}).whosInvolved({}).$}?area=${id}#asap-areas`}
          >
            {hasManyAreas ? (
              <span>
                <span css={styles.desktopOnly}>View </span>
                {name}
              </span>
            ) : (
              'View area'
            )}
            {arrowRightIcon}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default UserProfileTeamAsapAreas;
