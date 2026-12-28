import { colour } from '@asap-hub/react-components';
import { css } from '@emotion/react';

const styles = css({
  width: '100%',
  margin: 0,
  border: 'none',
  borderTop: `1px solid ${colour.border.secondary}`,
});

const DropdownDivider: React.FC = () => <hr css={styles} />;

export default DropdownDivider;
