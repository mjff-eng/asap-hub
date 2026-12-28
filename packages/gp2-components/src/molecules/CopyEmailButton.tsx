import { colour, CopyButton } from '@asap-hub/react-components';
import { css } from '@emotion/react';

type CopyEmailButtonProps = {
  email: string;
};

const styles = css({
  backgroundColor: 'inherit',
  borderColor: colour.brand.gp2[100],
  ':hover, :focus': {
    borderColor: colour.border.brand,
  },
  path: {
    fill: colour.foreground.brand,
  },
});

const CopyEmailButton: React.FC<CopyEmailButtonProps> = ({ email }) => (
  <CopyButton
    hoverTooltipText="Copy Email"
    clickTooltipText="Email Copied"
    onClick={() => navigator.clipboard.writeText(email)}
    overrideStyles={styles}
  />
);

export default CopyEmailButton;
