import { ComponentProps, ReactNode } from 'react';
import { css } from '@emotion/react';

import { Display, Paragraph } from '../atoms';
import { pageHeaderGap, pageHeaderTextStyles } from '../layout';
import { rem } from '../pixels';
import PageInfoContainer from './PageInfoContainer';
import type { PageWidth } from './PageConstraints';

const contentStyles = css({
  display: 'grid',
  rowGap: pageHeaderGap,
});

const descriptionRowStyles = css({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  columnGap: rem(24),
});

type PageHeaderProps = {
  readonly title: ComponentProps<typeof Display>['children'];
  readonly description?: ReactNode;
  readonly breadcrumbs?: ReactNode;
  /** The tabs. They sit on the bottom edge of the header. */
  readonly nav?: ReactNode;
  /** Buttons shown on the right of the description. */
  readonly actions?: ReactNode;
  readonly width?: PageWidth;
  readonly titleStyleAsHeading?: ComponentProps<
    typeof Display
  >['styleAsHeading'];
};

/**
 * The header of a listing or form page: breadcrumbs, title, description and
 * tabs. It has the
 * vertical spacing of the design system: 24px above the title, 32px between
 * the title, the description and the tabs, and 24px below the description
 * when there are no tabs.
 */
const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  nav,
  actions,
  width,
  titleStyleAsHeading,
}) => (
  <header>
    <PageInfoContainer width={width} nav={nav} breadcrumbs={breadcrumbs}>
      <div css={contentStyles}>
        <Display styleAsHeading={titleStyleAsHeading}>{title}</Display>
        {(description || actions) && (
          <div css={descriptionRowStyles}>
            {description && (
              <Paragraph
                accent="tertiary"
                noMargin
                styles={pageHeaderTextStyles}
              >
                {description}
              </Paragraph>
            )}
            {actions && <div>{actions}</div>}
          </div>
        )}
      </div>
    </PageInfoContainer>
  </header>
);

export default PageHeader;
