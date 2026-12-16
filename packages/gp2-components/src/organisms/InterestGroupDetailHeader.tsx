import { gp2 as gp2Model } from '@asap-hub/model';
import {
  accents,
  Breadcrumbs,
  colour,
  CopyButton,
  ExternalLinkIcon,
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

const { rem } = pixels;
const { createMailTo } = mail;

type InterestGroupDetailHeaderProps = Pick<
  gp2Model.InterestGroupResponse,
  'id' | 'title' | 'active' | 'contactEmail' | 'googleDrive'
>;

const imageBannerStyles = css({
  height: rem(72),
  backgroundImage: `url(${workingGroupsImage})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
});

// The header is as wide as the page, so the content takes the GP2 page grid
// to line up with the page content under it. The tabs sit on the bottom
// edge, so there is no space below them.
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
  [mediaBelow.tablet]: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
});

const pillsStyles = css({
  display: 'flex',
  gap: rem(8),
});

const titleStyles = css(text.headlineStyles[4], { margin: 0 });

const iconStyles = css({
  display: 'inline-flex',
  svg: {
    width: rem(20),
    height: rem(20),
  },
});

const contactStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
});

// The links keep the width of their content instead of filling the row.
const buttonStyles = css({
  display: 'inline-flex',
});

const copyButtonStyles = css({
  backgroundColor: 'inherit',
  borderColor: colour.brand.gp2[100],
  ':hover, :focus': {
    borderColor: colour.border.brand,
  },
  path: {
    fill: colour.foreground.brand,
  },
});

const InterestGroupDetailHeader: React.FC<InterestGroupDetailHeaderProps> = ({
  id,
  title,
  active,
  contactEmail,
  googleDrive,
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
                <span css={buttonStyles}>
                  <Link href={googleDrive} buttonStyle small noMargin>
                    {googleDriveIcon} Access drive{' '}
                    <span css={iconStyles}>
                      <ExternalLinkIcon />
                    </span>
                  </Link>
                </span>
              )}
            </div>
            <h2 css={titleStyles}>{title}</h2>
            {active && (
              <div css={contactStyles}>
                <span css={buttonStyles}>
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
                <CopyButton
                  hoverTooltipText="Copy Email"
                  clickTooltipText="Email Copied"
                  onClick={() => navigator.clipboard.writeText(contactEmail)}
                  overrideStyles={copyButtonStyles}
                />
              </div>
            )}
          </div>
          <TabNav>
            <TabLink href={route.overview({}).$}>Overview</TabLink>
          </TabNav>
        </div>
      </div>
    </header>
  );
};

export default InterestGroupDetailHeader;
