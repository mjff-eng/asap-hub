import { gp2 as gp2Model } from '@asap-hub/model';
import { gp2 as gp2Routing, logout, staticPages } from '@asap-hub/routing';
import { css } from '@emotion/react';

import {
  Anchor,
  Caption,
  casHeader,
  Divider,
  logoutIcon,
  NavigationLink,
  pixels,
} from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';
import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { projectIcon, UserIcon, workingGroupIcon } from '../icons';
import { dropdownBodyStyles } from '../dropdown-styles';
import { nonMobileQuery } from '../layout';
import DropdownDivider from './DropdownDivider';
import UserAccountLinks from './UserAccountLinks';
import UserMenuFooter from './UserMenuFooter';

const { rem } = pixels;
const {
  users: usersRoutes,
  projects: projectsRoute,
  workingGroups: workingGroupRoute,
} = gp2Routing;

const containerStyles = css({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  padding: `${rem(12)} ${rem(12)} ${rem(8)}`,
  [nonMobileQuery]: {
    paddingBottom: rem(12),
    minWidth: '312px',
  },
});

const accountMenuGapToScreenBottom = 16;

// The menu opens under the header, so the header height comes off the screen height.
const accountMenuStyles = css(dropdownBodyStyles, {
  maxHeight: `calc(100vh - ${rem(
    casHeader.gp2.height + accountMenuGapToScreenBottom,
  )})`,
  overflowY: 'auto',
});

const listStyles = css({
  listStyle: 'none',
  margin: 0,
  padding: 0,
});

const bottomLinksStyles = css({
  flexGrow: 1,
  display: 'flex',
  justifyContent: 'center',
  padding: `${rem(12)} ${rem(12)} 0`,
});

type UserMenuProps = Pick<gp2Model.UserResponse, 'projects' | 'workingGroups'> &
  Partial<Pick<gp2Model.UserResponse, 'interestGroups'>> & {
    closeUserMenu: (showMenu: boolean) => void;
    userId: string;
  };

const UserMenu: React.FC<UserMenuProps> = ({
  userId,
  projects,
  workingGroups,
  interestGroups = [],
  closeUserMenu,
}) => {
  const { isEnabled } = useFlags();
  let location: ReturnType<typeof useLocation> | undefined;

  // This hook *is* called unconditionally despite what rules-of-hooks says
  /* eslint-disable react-hooks/rules-of-hooks */
  try {
    location = useLocation();
  } catch {
    // If there is no router, fine, never auto-close the menu
  }
  /* eslint-enable react-hooks/rules-of-hooks */
  useEffect(() => {
    closeUserMenu(false);
  }, [closeUserMenu, location]);

  if (isEnabled('GP2_INTEREST_GROUPS')) {
    return (
      <nav css={accountMenuStyles}>
        <UserAccountLinks
          userId={userId}
          projects={projects}
          workingGroups={workingGroups}
          interestGroups={interestGroups}
        />
        <DropdownDivider />
        <UserMenuFooter />
      </nav>
    );
  }

  return (
    <nav css={containerStyles}>
      <ul css={listStyles}>
        <li>
          <NavigationLink
            href={usersRoutes({}).user({ userId }).$}
            icon={<UserIcon />}
          >
            My Profile
          </NavigationLink>
        </li>
      </ul>
      {(workingGroups.length > 0 || projects.length > 0) && (
        <>
          <ul css={listStyles}>
            {projects
              .filter(({ status }) => status === 'Active')
              .map(({ id, title }) => (
                <li key={`user-menu-project-${id}`}>
                  <NavigationLink
                    href={projectsRoute({}).project({ projectId: id }).$}
                    icon={projectIcon}
                  >
                    My project: {title}
                  </NavigationLink>
                </li>
              ))}
            {workingGroups.map(({ id, title }) => (
              <li key={`user-menu-working-group-${id}`}>
                <NavigationLink
                  href={
                    workingGroupRoute({}).workingGroup({ workingGroupId: id }).$
                  }
                  icon={workingGroupIcon}
                >
                  My working group: {title}
                </NavigationLink>
              </li>
            ))}
          </ul>
          <Divider />
        </>
      )}
      <ul css={listStyles}>
        <li>
          <NavigationLink href={logout({}).$} icon={logoutIcon}>
            Log Out
          </NavigationLink>
        </li>
      </ul>
      <div css={bottomLinksStyles}>
        <Caption accent="tertiary" asParagraph>
          <Anchor href={staticPages({}).terms({}).$}>Terms of Use</Anchor>
          {'  ·  '}
          <Anchor href={staticPages({}).privacyPolicy({}).$}>
            Privacy Notice
          </Anchor>
        </Caption>
      </div>
    </nav>
  );
};

export default UserMenu;
