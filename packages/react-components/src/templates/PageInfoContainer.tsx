import { ReactNode } from 'react';
import { css } from '@emotion/react';

import { colour } from '../colors';
import PageConstraints, { PageWidth } from './PageConstraints';
import { pageHeaderGap, pageHeaderVerticalPadding } from '../layout';

type PageInfoContainerProps = {
  children: ReactNode;
  nav?: ReactNode;
  breadcrumbs?: ReactNode;
  width?: PageWidth;
};

const containerStyles = css({
  background: colour.background.primary,
  boxShadow: `0 2px 4px -2px ${colour.neutral[100]}`,
  paddingTop: pageHeaderVerticalPadding,
});

const paddingBottomStyles = css({
  paddingBottom: pageHeaderVerticalPadding,
});

const navContainerStyles = css({
  marginTop: pageHeaderGap,
});

const breadcrumbsContainerStyles = css({
  paddingBottom: pageHeaderGap,
});

/**
 * The page header. It has the 24px above and below its content of the design
 * system at every breakpoint, instead of the page content spacing, and 32px
 * between the breadcrumbs, the content and the tabs. With a `nav` the tabs sit
 * on the bottom edge, so there is no space below them. The content must not
 * have a margin above its first element or below its last one.
 */
const PageInfoContainer: React.FC<PageInfoContainerProps> = ({
  children,
  nav,
  breadcrumbs,
  width,
}) => (
  <PageConstraints
    unconstrainedStyles={css([containerStyles, !nav && paddingBottomStyles])}
    as="div"
    noPaddingBottom
    noPaddingTop
    width={width}
  >
    {breadcrumbs && <div css={breadcrumbsContainerStyles}>{breadcrumbs}</div>}
    {children}
    {nav && <div css={navContainerStyles}>{nav}</div>}
  </PageConstraints>
);

export default PageInfoContainer;
