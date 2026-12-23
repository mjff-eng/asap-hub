import { colour, text } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { PropsWithChildren } from 'react';

const styles = css({
  ...text.captionRegularStyles,
  margin: 0,
  fontWeight: 700,
  color: colour.foreground.secondary,
  textTransform: 'uppercase',
});

const DropdownSectionTitle: React.FC<PropsWithChildren> = ({ children }) => (
  <h3 css={styles}>{children}</h3>
);

export default DropdownSectionTitle;
