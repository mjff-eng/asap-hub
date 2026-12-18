import {
  Divider,
  logoutIcon,
  NavigationLink,
} from '@asap-hub/react-components';
import { logout, staticPages } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { fileTextIcon, shieldIcon } from '../icons';
import UserMenuIcon from './UserMenuIcon';

const listStyles = css({
  listStyle: 'none',
  margin: 0,
  padding: 0,
});

const UserMenuFooter: React.FC = () => (
  <>
    <ul css={listStyles}>
      <li>
        <NavigationLink
          href={staticPages({}).terms({}).$}
          icon={<UserMenuIcon icon={fileTextIcon} />}
        >
          Terms of use
        </NavigationLink>
      </li>
      <li>
        <NavigationLink
          href={staticPages({}).privacyPolicy({}).$}
          icon={<UserMenuIcon icon={shieldIcon} />}
        >
          Privacy notice
        </NavigationLink>
      </li>
    </ul>
    <Divider />
    <ul css={listStyles}>
      <li>
        <NavigationLink
          href={logout({}).$}
          icon={<UserMenuIcon icon={logoutIcon} />}
        >
          Sign out
        </NavigationLink>
      </li>
    </ul>
  </>
);

export default UserMenuFooter;
