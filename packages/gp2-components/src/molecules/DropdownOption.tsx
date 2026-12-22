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

type DropdownOptionProps = PropsWithChildren<{
  readonly href: string;
}>;

const DropdownOption: React.FC<DropdownOptionProps> = ({ href, children }) => (
  <Navigation href={href} styles={optionStyles}>
    {children}
  </Navigation>
);

export default DropdownOption;
