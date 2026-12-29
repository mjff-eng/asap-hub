import { gp2 as gp2Model } from '@asap-hub/model';
import {
  accents,
  Breadcrumbs,
  googleDriveIcon,
  Link,
  mail,
  mailIcon,
  mediaBelow,
  pageContainerStyles,
  pageHeaderGap,
  pageHeaderVerticalPadding,
  Pill,
  pixels,
  TabLink,
  TabNav,
  text,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { workingGroupsImage } from '../images';
import CopyEmailButton from '../molecules/CopyEmailButton';

const { rem } = pixels;
const { createMailTo } = mail;

type InterestGroupDetailHeaderProps = Pick<
  gp2Model.InterestGroupResponse,
  'id' | 'title' | 'active' | 'contactEmail' | 'googleDrive'
> & {
  upcomingTotal: number;
  pastTotal: number;
};

const imageBannerStyles = css({
  height: rem(72),
  backgroundImage: `url(${workingGroupsImage})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
});

const cardStyles = css({
  borderWidth: 0,
  borderBottomWidth: 1,
  borderStyle: 'solid',
});

const contentStyles = css(pageContainerStyles.gp2, {
  display: 'flex',
  flexDirection: 'column',
  gap: pageHeaderGap,
  paddingTop: pageHeaderVerticalPadding,
});

const infoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
});

const topRowStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: rem(16),
});

const pillsStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(8),
});

const driveLinkStyles = css({
  display: 'inline-flex',
  [mediaBelow.tablet]: {
    '& > a:has(> svg + span)': {
      paddingLeft: rem(8),
      paddingRight: rem(8),
    },
    '& > a > span': {
      display: 'none',
    },
  },
});

const titleStyles = css(text.headlineStyles[4], { margin: 0 });

const contactStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
});

const fitContentStyles = css({
  display: 'inline-flex',
});

const InterestGroupDetailHeader: React.FC<InterestGroupDetailHeaderProps> = ({
  id,
  title,
  active,
  contactEmail,
  googleDrive,
  upcomingTotal,
  pastTotal,
}) => {
  const route = gp2Routing
    .interestGroups({})
    .interestGroup({ interestGroupId: id });

  return (
    <header>
      <div css={imageBannerStyles} />
      <div css={[cardStyles, accents.default]}>
        <div css={contentStyles}>
          <Breadcrumbs
            homeHref="/"
            items={[
              {
                label: 'Interest Groups',
                href: gp2Routing.interestGroups({}).$,
              },
              { label: title },
            ]}
          />
          <div css={infoStyles}>
            <div css={topRowStyles}>
              <div css={pillsStyles}>
                <Pill
                  small={false}
                  noMargin
                  accent={active ? 'info' : 'warning'}
                >
                  {active ? 'Active' : 'Inactive'}
                </Pill>
                <Pill small={false} noMargin accent="white">
                  Interest Group
                </Pill>
              </div>
              {googleDrive && (
                <span css={driveLinkStyles}>
                  <Link
                    href={googleDrive}
                    label="Access drive"
                    buttonStyle
                    small
                    noMargin
                  >
                    {googleDriveIcon} Access drive
                  </Link>
                </span>
              )}
            </div>
            <h2 css={titleStyles}>{title}</h2>
            {active && (
              <div css={contactStyles}>
                <span css={fitContentStyles}>
                  <Link
                    buttonStyle
                    small
                    primary
                    noMargin
                    href={createMailTo(contactEmail)}
                  >
                    Contact Interest Group
                    {mailIcon}
                  </Link>
                </span>
                <CopyEmailButton email={contactEmail} />
              </div>
            )}
          </div>
          <TabNav>
            <TabLink href={route.overview({}).$}>Overview</TabLink>
            <TabLink href={route.upcoming({}).$}>
              Upcoming Events ({upcomingTotal})
            </TabLink>
            <TabLink href={route.past({}).$}>Past Events ({pastTotal})</TabLink>
          </TabNav>
        </div>
      </div>
    </header>
  );
};

export default InterestGroupDetailHeader;
