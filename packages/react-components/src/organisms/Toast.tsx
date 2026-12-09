import { ReactNode } from 'react';
import { css, CSSObject } from '@emotion/react';
import type { EmotionJSX } from '@emotion/react/types/jsx-namespace';

import { layoutStyles } from '../text';
import { Paragraph } from '../atoms';
import {
  crossIcon,
  errorIcon,
  infoCircleYellowIcon,
  informationIcon,
  successIcon,
  successLargeIcon,
} from '../icons';
import { rem, remUnit } from '../pixels';
import { mediaFrom } from '../layout';
import { colour } from '../colors';

const SIDE_PADDING = 24;
const BANNER_SIDE_PADDING = 16;

const buttonResetStyles = css({
  padding: 0,
  border: 'none',
  backgroundColor: 'unset',
});

const iconStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
});
const alignIconWithParagraphStyles = css({
  marginTop: layoutStyles.marginTop,
});

const styles = css({
  boxSizing: 'border-box',
  width: '100%',
  padding: `${remUnit(12)} ${rem(SIDE_PADDING)}`,
  [mediaFrom.tablet]: {
    paddingTop: remUnit(6),
    paddingBottom: remUnit(6),
  },
  position: 'relative',
});

const crossIconStyles = css(iconStyles, alignIconWithParagraphStyles, {
  position: 'absolute',
  right: SIDE_PADDING, // right is from border box, not content box
  cursor: 'pointer',
});
// The alert banner of a page in the CAS Design System: 16px at the sides and
// 56px tall with one line of text (4px of padding, 12px of margin around the
// text and its 24px line), at every breakpoint.
const bannerStyles = css({
  padding: `${remUnit(4)} ${rem(BANNER_SIDE_PADDING)}`,
  [mediaFrom.tablet]: {
    paddingTop: remUnit(4),
    paddingBottom: remUnit(4),
  },
});
const bannerCrossIconStyles = css({
  right: BANNER_SIDE_PADDING,
});

const crossPlaceholderStyles = css(iconStyles, {
  display: 'inline-block',
  height: 0,
  paddingTop: 0,
  paddingBottom: 0,

  marginLeft: rem(12),
});

const wrapStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  flexFlow: 'row',
  gap: rem(50),
});

export type ToastAccents =
  | 'error'
  | 'info'
  | 'warning'
  | 'success'
  | 'successLarge';

const accentIcons: Record<ToastAccents, EmotionJSX.Element> = {
  error: errorIcon,
  info: informationIcon,
  warning: infoCircleYellowIcon,
  success: successIcon,
  successLarge: successLargeIcon,
};

const statusStyles = (
  status: 'error' | 'info' | 'warning' | 'success',
): CSSObject => ({
  backgroundColor: colour.background[status],
  borderColor: colour.border[status],
  color: colour.foreground[status],
  svg: { stroke: colour.foreground[status] },
});

const accentStyles: Record<ToastAccents, CSSObject> = {
  error: statusStyles('error'),
  info: statusStyles('info'),
  warning: statusStyles('warning'),
  success: statusStyles('success'),
  successLarge: statusStyles('success'),
};

const roundedStyles = css({
  borderWidth: 1,
  borderRadius: 8,
  borderStyle: 'solid',
});

const borderlessStyles = css({
  borderWidth: 0,
});

interface ToastProps {
  children: ReactNode;
  onClose?: () => void;
  accent?: ToastAccents;
  rounded?: boolean;
  /** Renders the toast as the alert banner of a page. */
  banner?: boolean;
  borderless?: boolean;
  icon?: ReactNode;
}
const Toast: React.FC<ToastProps> = ({
  children,
  onClose,
  accent = 'error',
  rounded,
  banner,
  borderless,
  icon = accentIcons[accent],
}) => (
  <section
    css={[
      styles,
      accentStyles[accent],
      rounded && roundedStyles,
      banner && bannerStyles,
      borderless && borderlessStyles,
    ]}
  >
    {onClose && (
      <button
        aria-label="Close"
        onClick={onClose}
        css={[
          buttonResetStyles,
          crossIconStyles,
          banner && bannerCrossIconStyles,
        ]}
      >
        {crossIcon}
      </button>
    )}
    <div
      css={[
        wrapStyles,
        css({ gap: rem(16), alignItems: 'flex-start', marginBlock: rem(12) }),
      ]}
    >
      <div css={[iconStyles]}>{icon}</div>
      <div css={[wrapStyles, !onClose && { justifyContent: 'center' }]}>
        <Paragraph noMargin>{children}</Paragraph>
        {onClose && <span css={crossPlaceholderStyles}> </span>}
      </div>
    </div>
  </section>
);

export default Toast;
