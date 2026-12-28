import {
  mediaBelow,
  mediaFrom,
  pixels,
  tagSearchIcon,
} from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';
import { gp2 } from '@asap-hub/routing';
import { css } from '@emotion/react';
import React from 'react';
import {
  eventsIcon,
  outputsIcon,
  projectIcon,
  UserIcon,
  workingGroupIcon,
} from '../icons';
import newsIcon from '../icons/news-icon';
import NavigationDropdown from '../molecules/NavigationDropdown';
import NavigationLink from '../molecules/NavigationLink';

const {
  workingGroups,
  interestGroups,
  users,
  projects,
  outputs,
  events,
  newsList,
  tags,
} = gp2;
const { rem } = pixels;

const listStyles = css({
  margin: '0',
  padding: '0',
  display: 'flex',
  flexDirection: 'row',
  listStyle: 'none',
  [mediaBelow.laptop]: {
    flexDirection: 'column',
    gap: 0,
    padding: rem(16),
  },
});

const mobileMenuListStyles = css({
  [mediaBelow.laptop]: {
    padding: 0,
    gap: rem(12),
  },
});

// Below the laptop breakpoint the tag search icon leaves the header and is a
// link in the menu; from laptop up it is the icon at the end of the header.
const menuOnlyStyles = css({
  [mediaFrom.laptop]: {
    display: 'none',
  },
});

const GroupsNavigation: React.FC = () => {
  const { isEnabled } = useFlags();

  return isEnabled('GP2_INTEREST_GROUPS') ? (
    <NavigationDropdown
      label="Groups"
      items={[
        { label: 'Working Groups', href: workingGroups({}).$ },
        { label: 'Interest Groups', href: interestGroups({}).$ },
      ]}
    />
  ) : (
    <NavigationLink
      href={workingGroups({}).$}
      icon={workingGroupIcon}
      enabled={true}
    >
      Groups
    </NavigationLink>
  );
};

const headerHeightStyles = css({
  [mediaFrom.laptop]: {
    height: '100%',
  },
});

const MainNavigation: React.FC = () => {
  const { isEnabled } = useFlags();
  const isNewNavigation = isEnabled('GP2_INTEREST_GROUPS');
  const itemIcon = (icon: JSX.Element) => (isNewNavigation ? undefined : icon);

  return (
    <nav css={isNewNavigation && headerHeightStyles}>
      <ul
        css={[
          listStyles,
          isNewNavigation && headerHeightStyles,
          isNewNavigation && mobileMenuListStyles,
        ]}
      >
        <li>
          <NavigationLink href={users({}).$} icon={itemIcon(<UserIcon />)}>
            People
          </NavigationLink>
        </li>
        <li>
          <GroupsNavigation />
        </li>
        <li>
          <NavigationLink href={projects({}).$} icon={itemIcon(projectIcon)}>
            Projects
          </NavigationLink>
        </li>
        <li>
          <NavigationLink href={outputs({}).$} icon={itemIcon(outputsIcon)}>
            Outputs
          </NavigationLink>
        </li>
        <li>
          <NavigationLink href={events({}).$} icon={itemIcon(eventsIcon)}>
            Events
          </NavigationLink>
        </li>
        <li>
          <NavigationLink href={newsList({}).$} icon={itemIcon(newsIcon)}>
            News
          </NavigationLink>
        </li>
        {!isNewNavigation && (
          <li css={menuOnlyStyles}>
            <NavigationLink href={tags({}).$} icon={tagSearchIcon}>
              Tags Search
            </NavigationLink>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default MainNavigation;
