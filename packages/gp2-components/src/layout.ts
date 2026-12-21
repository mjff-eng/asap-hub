import {
  casHeader,
  pixels,
  colour,
  mediaBelow,
  mediaFrom,
  pageContainerStyles,
  pageContentPaddingBottomStyles,
  pageContentPaddingTopStyles,
  pageContentTopBleedStyles,
  pageContentVerticalPaddingStyles,
  pageSectionGap,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';

const { rem, remUnit } = pixels;

// A navigation link in the header, set on the element that wraps it. The
// link's own vertical padding makes it taller than the header, so it takes
// the header height instead and centres its content. The link is either an
// anchor with the padding, or a router anchor around a div with the padding.
export const headerLinkStyles = css({
  '& > a, & > a > div': {
    boxSizing: 'border-box',
    height: remUnit(casHeader.gp2.height),
    paddingTop: 0,
    paddingBottom: 0,
    display: 'flex',
    alignItems: 'center',
  },
});

// The padding is on each item rather than on the header, so the Groups
// dropdown still opens at the bottom of the header.
export const headerMenuItemSlotStyles = css({
  [mediaFrom.laptop]: {
    boxSizing: 'border-box',
    display: 'flex',
    height: '100%',
    padding: `${rem(4)} 0`,
  },
});

export const mobileQuery = mediaBelow.tablet;
export const nonMobileQuery = mediaFrom.tablet;

// Pages that start with a header keep this space above it; the space below
// the header and at the end of the page follows the page content spacing.
const layoutHeaderTopPadding = { mobile: 33, tablet: 48 };

// Removes the space above the page content, for a header that sits flush
// against the top of a page with `layoutContentStyles`.
export const removeLayoutPaddingStyles = pageContentTopBleedStyles;

// The page content of a GP2 page without a header: the GP2 page grid of the
// CAS Design System (24px margins on mobile, 56px from tablet up, at most
// 900px wide and centred) with the page content spacing above and below
// (40px on mobile, 48px on tablet, 64px from laptop up).
export const layoutContentStyles = css(
  pageContainerStyles.gp2,
  pageContentVerticalPaddingStyles,
);

// The same grid for a page that starts with a header, followed by a main
// element with `mainStyles`.
export const layoutWithHeaderStyles = css(
  pageContainerStyles.gp2,
  {
    paddingTop: remUnit(layoutHeaderTopPadding.mobile),
    [mediaFrom.tablet]: {
      paddingTop: remUnit(layoutHeaderTopPadding.tablet),
    },
  },
  pageContentPaddingBottomStyles,
);

export const detailHeaderStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(32),
  borderBottom: `1px solid ${colour.border.tertiary}`,
});

// The sections (cards) of the page content, 32px apart
export const sectionsStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: pageSectionGap,
});

// The sections of a page under its header. The space below the last section
// comes from the page (`layoutWithHeaderStyles`).
export const mainStyles = css(sectionsStyles, pageContentPaddingTopStyles);

export const buttonWrapperStyle = css({
  margin: 'auto',
  width: 'fit-content',
  [mobileQuery]: {
    width: '100%',
  },
});

export const modalStyles = css({
  width: '100%',
  height: '100%',
  display: 'grid',
  gridTemplateRows: `max-content 1fr max-content`,
});

export const footerStyles = css({
  display: 'flex',
  gap: rem(24),
  marginTop: rem(32),
  justifyContent: 'space-between',
  [mobileQuery]: {
    display: 'flex',
    flexDirection: 'column-reverse',
  },

  borderTop: `1px solid ${colour.border.tertiary}`,
});

export const padding24Styles = css({
  paddingTop: rem(24),
});

export const formContainer = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(18),
  overflowY: 'scroll',
  [mobileQuery]: {
    overflowY: 'unset',
  },
});
