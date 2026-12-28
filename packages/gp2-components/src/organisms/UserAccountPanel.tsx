import { chevronLeftIcon, colour, pixels } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import { dropdownColumnStyles } from '../dropdown-styles';
import DropdownDivider from '../molecules/DropdownDivider';
import UserAccountLinks from '../molecules/UserAccountLinks';

const { rem, unitlessLineHeight } = pixels;

const backButtonStyles = css({
  boxSizing: 'border-box',
  width: '100%',
  margin: 0,
  padding: `${rem(8)} ${rem(12)} ${rem(8)} ${rem(8)}`,
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  border: 'none',
  borderRadius: rem(8),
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
  <nav aria-label="Account" css={dropdownColumnStyles}>
    <button type="button" css={backButtonStyles} onClick={onBack}>
      <span aria-hidden="true" css={chevronStyles}>
        {chevronLeftIcon}
      </span>
      Menu
    </button>
    <DropdownDivider />
    <UserAccountLinks {...userAccountLinksProps} />
  </nav>
);

export default UserAccountPanel;
