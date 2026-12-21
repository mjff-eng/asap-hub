import { logoutIcon } from '@asap-hub/react-components';
import { logout, staticPages } from '@asap-hub/routing';
import { dropdownColumnStyles, dropdownListStyles } from '../dropdown-styles';
import { fileTextIcon, shieldIcon } from '../icons';
import DropdownDivider from './DropdownDivider';
import DropdownOption from './DropdownOption';

const UserMenuFooter: React.FC = () => (
  <div css={dropdownColumnStyles}>
    <ul css={dropdownListStyles}>
      <li>
        <DropdownOption href={staticPages({}).terms({}).$} icon={fileTextIcon}>
          Terms of use
        </DropdownOption>
      </li>
      <li>
        <DropdownOption
          href={staticPages({}).privacyPolicy({}).$}
          icon={shieldIcon}
        >
          Privacy notice
        </DropdownOption>
      </li>
    </ul>
    <DropdownDivider />
    <ul css={dropdownListStyles}>
      <li>
        <DropdownOption href={logout({}).$} icon={logoutIcon}>
          Sign out
        </DropdownOption>
      </li>
    </ul>
  </div>
);

export default UserMenuFooter;
