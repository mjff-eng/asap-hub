import { getLatestUserAward, UserResponse } from '@asap-hub/model';
import { UserProfileContext } from '@asap-hub/react-context';
import { dashboard, network } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { useContext } from 'react';

import { CopyButton, Display, Link, StateTag, TabLink } from '../atoms';
import { colour } from '../colors';
import { formatDateToTimezone } from '../date';
import {
  alumniBadgeIcon,
  CircleAlertIcon,
  editSquareIcon,
  mailIcon,
  MapPinIcon,
  MessageAlertIcon,
} from '../icons';
import { createMailTo } from '../mail';
import {
  Breadcrumbs,
  ExternalProfiles,
  TabNav,
  UserProfileAvatar,
  UserProfilePersonalText,
} from '../molecules';
import { Toast } from '../organisms';
import { badgesAnchorId } from '../organisms/UserProfileBadges';
import { rem } from '../pixels';
import { mediaFrom } from '../layout';
import { captionRegularStyles, fontStyles } from '../text';
import {
  AboutGroup,
  aboutGroups,
  formatAboutGroupPosition,
} from '../utils/about-group';
import PageInfoContainer from './PageInfoContainer';

const desktopQuery = mediaFrom.tablet;

const AVATAR_SIZE = 96;
const AVATAR_SIZE_DESKTOP = 120;
const LOCATION_ICON_SIZE = 20;

const alumniToastStyles = css({
  fontWeight: 500,
});

const noTeamAffiliationTooltip = {
  icon: <MessageAlertIcon color={colour.foreground.primary} />,
  width: 296,
  background: colour.foreground.secondary,
  position: 'bottom' as const,
  fixedWidth: true,
  overrideTooltipStyles: css(captionRegularStyles, {
    textAlign: 'center',
    background: colour.foreground.secondary,
    paddingTop: rem(3),
    paddingBottom: rem(3),
  }),
};

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(32),

  [desktopQuery]: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});

const avatarSizeStyles = css({
  [desktopQuery]: {
    width: rem(AVATAR_SIZE_DESKTOP),
    height: rem(AVATAR_SIZE_DESKTOP),
  },
});

const avatarStyles = css({
  flexShrink: 0,
});

const dataStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
  flexGrow: 1,
  minWidth: 0,
});

const nameRowStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(24),

  [desktopQuery]: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: rem(16),
  },
});

const nameStyles = css({
  minWidth: 0,
});

const alumniTagStyles = css(fontStyles, {
  display: 'inline-flex',
  verticalAlign: 'middle',
  marginLeft: rem(12),
  fontWeight: 'normal',
});

const degreeStyles = css({
  whiteSpace: 'nowrap',
});

const degreePlaceholderStyles = css({
  color: colour.foreground.disabled,
});

const buttonIconStyles = css({
  'a > svg': {
    height: rem(20),
    paddingTop: rem(2),
    paddingBottom: rem(2),
  },
});

const editButtonStyles = css(buttonIconStyles, {
  flexShrink: 0,
});

const infoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
});

const contactRowStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(16),
  // 32px above the contact row on mobile: the 24px gap plus 8px.
  marginTop: rem(8),

  [desktopQuery]: {
    marginTop: 0,
  },
});

const contactStyles = css(buttonIconStyles, {
  display: 'flex',
  flexBasis: '100%',
  '> a': { flexGrow: 1 },

  [desktopQuery]: {
    flexBasis: 'auto',
  },
});

const editContactStyles = css({
  [desktopQuery]: {
    marginLeft: 'auto',
  },
});

type UserProfileHeaderNewProps = Pick<
  UserResponse,
  | 'id'
  | 'lastModifiedDate'
  | 'alumniSinceDate'
  | 'alumniLastUpdated'
  | 'alumniLocation'
  | 'avatarUrl'
  | 'contactEmail'
  | 'email'
  | 'fullDisplayName'
  | 'firstName'
  | 'institution'
  | 'jobTitle'
  | 'lastName'
  | 'country'
  | 'stateOrProvince'
  | 'city'
  | 'role'
  | 'social'
  | 'teams'
  | 'degree'
  | 'labs'
> & {
  readonly onImageSelect?: (file: File) => void;
  readonly avatarSaving?: boolean;

  readonly editPersonalInfoHref?: string;
  readonly editContactInfoHref?: string;
  readonly sharedOutputsCount?: number;
  readonly upcomingEventsCount?: number;
  readonly pastEventsCount?: number;
  readonly aboutGroup?: AboutGroup;
};

const UserProfileHeaderNew: React.FC<UserProfileHeaderNewProps> = ({
  id,
  lastModifiedDate,
  alumniSinceDate,
  alumniLastUpdated,
  alumniLocation,
  fullDisplayName,
  country,
  stateOrProvince,
  city,
  institution,
  firstName,
  lastName,
  teams,
  jobTitle,
  avatarUrl,
  contactEmail,
  email,
  degree,
  onImageSelect,
  avatarSaving,
  labs,
  editPersonalInfoHref,
  editContactInfoHref,
  role: _role,
  social,
  sharedOutputsCount,
  upcomingEventsCount,
  pastEventsCount,
  aboutGroup,
}) => {
  const tabRoutes = network({}).users({}).user({ userId: id });
  const { isOwnProfile } = useContext(UserProfileContext);
  const isAboutGroupProfile = !!aboutGroup;
  const latestAward = isAboutGroupProfile
    ? undefined
    : getLatestUserAward(teams);
  const isAlumni = !!alumniSinceDate;

  return (
    <>
      {alumniSinceDate && (
        <Toast accent="warning" icon={<CircleAlertIcon />}>
          <span css={alumniToastStyles}>
            Records indicate the individual transitioned to alumni status on{' '}
            {formatDateToTimezone(alumniSinceDate, 'do MMMM yyyy')}
            {alumniLocation &&
              `, with their final affiliation noted at ${alumniLocation}`}
            .
            <br />
            Because this individual can not access the Hub, current details may
            not be up to date. The profile was last modified on{' '}
            {formatDateToTimezone(
              alumniLastUpdated || lastModifiedDate,
              'do MMMM yyyy',
            )}
            .
          </span>
        </Toast>
      )}
      <header>
        <PageInfoContainer
          breadcrumbs={
            <Breadcrumbs
              homeHref={dashboard({}).$}
              items={[
                { label: 'People', href: network({}).users({}).$ },
                { label: fullDisplayName },
              ]}
            />
          }
          nav={
            <TabNav>
              <TabLink href={tabRoutes.overview({}).$}>Overview</TabLink>
              {!isAboutGroupProfile && (
                <TabLink href={tabRoutes.memberships({}).$}>
                  Memberships
                </TabLink>
              )}
              {!isAboutGroupProfile && (
                <TabLink href={tabRoutes.outputs({}).$}>
                  Outputs
                  {sharedOutputsCount !== undefined &&
                    ` (${sharedOutputsCount})`}
                </TabLink>
              )}
              {!isAlumni && (!isAboutGroupProfile || !!upcomingEventsCount) && (
                <TabLink href={tabRoutes.upcoming({}).$}>
                  Upcoming Events
                  {upcomingEventsCount !== undefined &&
                    ` (${upcomingEventsCount})`}
                </TabLink>
              )}
              {(!isAboutGroupProfile || !!pastEventsCount) && (
                <TabLink href={tabRoutes.past({}).$}>
                  Past Events
                  {pastEventsCount !== undefined && ` (${pastEventsCount})`}
                </TabLink>
              )}
            </TabNav>
          }
        >
          <div css={containerStyles}>
            <div css={avatarStyles}>
              <UserProfileAvatar
                avatarUrl={avatarUrl}
                firstName={firstName}
                lastName={lastName}
                size={AVATAR_SIZE}
                overrideStyles={avatarSizeStyles}
                badge={
                  latestAward?.iconUrl
                    ? {
                        name: latestAward.name,
                        iconUrl: latestAward.iconUrl,
                        href: `${tabRoutes.overview({}).$}#${badgesAnchorId}`,
                      }
                    : undefined
                }
                onImageSelect={onImageSelect}
                avatarSaving={avatarSaving}
              />
            </div>

            <div css={dataStyles}>
              <div css={nameRowStyles}>
                <div css={nameStyles}>
                  <Display styleAsHeading={2}>
                    {fullDisplayName}
                    {degree ? (
                      <span css={degreeStyles}>, {degree}</span>
                    ) : isOwnProfile ? (
                      <span css={[degreeStyles, degreePlaceholderStyles]}>
                        , Degree
                      </span>
                    ) : null}
                    {isAlumni && (
                      <span css={alumniTagStyles}>
                        <StateTag icon={alumniBadgeIcon} label="Alumni" />
                      </span>
                    )}
                  </Display>
                </div>

                {editPersonalInfoHref && (
                  <div css={editButtonStyles}>
                    <Link
                      buttonStyle
                      small
                      noMargin
                      href={editPersonalInfoHref}
                    >
                      {editSquareIcon}
                      Edit profile
                    </Link>
                  </div>
                )}
              </div>

              <div css={infoStyles}>
                <UserProfilePersonalText
                  institution={institution}
                  country={country}
                  stateOrProvince={stateOrProvince}
                  city={city}
                  jobTitle={jobTitle}
                  teams={teams}
                  labs={labs}
                  isAlumni={isAlumni}
                  variant="compact"
                  positionOverride={
                    aboutGroup &&
                    formatAboutGroupPosition(
                      jobTitle,
                      aboutGroups[aboutGroup].profileLabel,
                    )
                  }
                  noTeamAffiliationTooltip={noTeamAffiliationTooltip}
                  locationIcon={
                    <MapPinIcon
                      size={LOCATION_ICON_SIZE}
                      color={colour.foreground.tertiary}
                    />
                  }
                />
                {!isAlumni && social && <ExternalProfiles {...social} />}
              </div>

              {!isAlumni && (!isAboutGroupProfile || editContactInfoHref) && (
                <div css={contactRowStyles}>
                  {!isAboutGroupProfile && (
                    <>
                      <div css={contactStyles}>
                        <Link
                          buttonStyle
                          small
                          primary
                          noMargin
                          href={createMailTo(contactEmail || email)}
                        >
                          {`Contact ${firstName}`}
                          {mailIcon}
                        </Link>
                      </div>
                      <CopyButton
                        hoverTooltipText="Copy Email"
                        clickTooltipText="Email Copied"
                        onClick={() =>
                          navigator.clipboard.writeText(contactEmail || email)
                        }
                      />
                    </>
                  )}
                  {editContactInfoHref && (
                    <div css={[editButtonStyles, editContactStyles]}>
                      <Link
                        buttonStyle
                        small
                        noMargin
                        href={editContactInfoHref}
                      >
                        {editSquareIcon}
                        Edit contact
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </PageInfoContainer>
      </header>
    </>
  );
};

export default UserProfileHeaderNew;
