import { Navigation, pixels, text } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { PropsWithChildren } from 'react';

const { rem } = pixels;

const itemStyles = css({
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  height: '100%',
  padding: `0 ${rem(16)}`,
  borderRadius: rem(4),
  '.active > &': {
    fontWeight: text.headlineStyles['body/medium'].fontWeight,
  },
});

type HeaderMenuItemProps = PropsWithChildren<{
  readonly href: string;
}>;

const HeaderMenuItem: React.FC<HeaderMenuItemProps> = ({ href, children }) => (
  <Navigation href={href} styles={itemStyles}>
    {children}
  </Navigation>
);

export default HeaderMenuItem;
