import {
  chevronLeftIcon,
  colour,
  Divider,
  pixels,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import UserAccountLinks from '../molecules/UserAccountLinks';

const { rem, unitlessLineHeight } = pixels;

const backButtonStyles = css({
  boxSizing: 'border-box',
  width: '100%',
  margin: 0,
  padding: rem(12),
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  border: 'none',
  borderRadius: rem(6),
  backgroundColor: 'unset',
  color: colour.foreground.primary,
  font: 'inherit',
  fontSize: rem(16),
  fontWeight: 700,
  lineHeight: unitlessLineHeight(16, 24),
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'background-color 100ms ease-in-out',
  ':hover, :focus': {
    backgroundColor: colour.background.tertiary,
  },
});

const chevronStyles = css({
  display: 'flex',
});

type UserAccountPanelProps = ComponentProps<typeof UserAccountLinks> & {
  readonly onBack: () => void;
};

const UserAccountPanel: React.FC<UserAccountPanelProps> = ({
  onBack,
  ...userAccountLinksProps
}) => (
  <nav aria-label="Account">
    <button type="button" css={backButtonStyles} onClick={onBack}>
      <span aria-hidden="true" css={chevronStyles}>
        {chevronLeftIcon}
      </span>
      Menu
    </button>
    <Divider />
    <UserAccountLinks {...userAccountLinksProps} />
  </nav>
);

export default UserAccountPanel;
