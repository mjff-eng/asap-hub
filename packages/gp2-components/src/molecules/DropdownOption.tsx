import { colour, Navigation, pixels, text } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { PropsWithChildren } from 'react';

const { rem } = pixels;

const optionStyles = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: rem(8),
  padding: `${rem(8)} ${rem(12)}`,
  borderRadius: rem(8),
  color: colour.foreground.secondary,
  ':hover, :focus': {
    backgroundColor: colour.background.hover,
    color: colour.foreground.primary,
  },
  '.active > &, &.active': {
    fontWeight: text.headlineStyles['body/medium'].fontWeight,
  },
});

// As tall as one line of text, so the icon stays on the first line when the label wraps.
const iconStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: rem(20),
  height: rem(24),
  svg: {
    width: rem(20),
    height: rem(20),
  },
});

type DropdownOptionProps = PropsWithChildren<{
  readonly href: string;
  readonly icon?: JSX.Element;
}>;

const DropdownOption: React.FC<DropdownOptionProps> = ({
  href,
  icon,
  children,
}) => (
  <Navigation href={href} styles={optionStyles}>
    {icon && <span css={iconStyles}>{icon}</span>}
    <span>{children}</span>
  </Navigation>
);

export default DropdownOption;
