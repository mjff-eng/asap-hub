import { css, SerializedStyles } from '@emotion/react';
import { ReactNode } from 'react';
import {
  pageContainerStyles,
  pageContentContainerStyles,
  pageContentPaddingBottomStyles,
  pageContentPaddingTopStyles,
  pageHeaderGap,
  pageHeaderVerticalPadding,
} from '../layout';

const containerStyles = css({
  display: 'flex',
  flexFlow: 'column',
});

const navPaddingTopStyles = css({
  paddingTop: pageHeaderVerticalPadding,
});

const navStyles = css({
  marginBottom: pageHeaderGap,
});

export type PageWidth = 'container' | 'content';

type PageConstraintsProps = {
  children: ReactNode;
  /**
   * The breadcrumbs or the back link of a page without a page header. They
   * sit 24px from the top, like in a page header, and 32px above the content.
   */
  nav?: ReactNode;
  as?: 'header' | 'main' | 'div' | 'article';
  noPaddingBottom?: boolean;
  noPaddingTop?: boolean;
  unconstrainedStyles?: SerializedStyles;
  /**
   * `container` fills the page grid: detail pages, tables, dashboards,
   * charts and tile grids. `content` is at most 900px wide and centred:
   * search and directory lists.
   */
  width?: PageWidth;
};

/**
 * A layout component that provides consistent page-width constraints and horizontal
 * padding across different screen sizes.
 *
 * Use `PageConstraints` to create consistent layout boundaries for page sections.
 * The side margins and max width follow the CRN page grid of the CAS Design
 * System at each breakpoint (see cas-layout.ts), so content sections line up
 * across pages. Another product sets its own page grid through the theme.
 * The space above and below follows the page content spacing of the design
 * system: 40px on mobile, 48px on tablet and 64px from laptop up. With a `nav`
 * the space above is the 24px of a page header instead.
 */
const PageConstraints: React.FC<PageConstraintsProps> = ({
  children,
  nav,
  as: Component = 'div',
  noPaddingBottom,
  noPaddingTop,
  unconstrainedStyles,
  width = 'container',
}) => (
  <Component
    css={css([
      containerStyles,
      nav ? navPaddingTopStyles : !noPaddingTop && pageContentPaddingTopStyles,
      !noPaddingBottom && pageContentPaddingBottomStyles,
      unconstrainedStyles,
    ])}
  >
    <div
      css={({ components }) =>
        width === 'content'
          ? components?.PageConstraints?.contentStyles ??
            pageContentContainerStyles.crn
          : components?.PageConstraints?.containerStyles ??
            pageContainerStyles.crn
      }
    >
      {nav && <div css={navStyles}>{nav}</div>}
      {children}
    </div>
  </Component>
);

export default PageConstraints;
