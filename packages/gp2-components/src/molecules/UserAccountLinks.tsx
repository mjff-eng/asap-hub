import { gp2 as gp2Model } from '@asap-hub/model';
import { Divider, NavigationLink } from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import {
  noInterestGroupsIcon,
  projectIcon,
  UserIcon,
  workingGroupIcon,
} from '../icons';
import UserMenuIcon from './UserMenuIcon';
import UserMenuSection from './UserMenuSection';

const listStyles = css({
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

// Matches the "Active" tab of the user profile.
const isCurrentInterestGroup = ({
  active,
  inactiveSinceDate,
}: gp2Model.UserInterestGroup) => active && !inactiveSinceDate;

type UserAccountLinksProps = Pick<
  gp2Model.UserResponse,
  'projects' | 'workingGroups' | 'interestGroups'
> & {
  readonly userId: string;
};

const UserAccountLinks: React.FC<UserAccountLinksProps> = ({
  userId,
  projects,
  workingGroups,
  interestGroups,
}) => {
  const { isEnabled } = useFlags();

  const sections = [
    {
      title: 'My working groups',
      icon: workingGroupIcon,
      items: workingGroups
        .filter(({ inactiveSinceDate }) => !inactiveSinceDate)
        .map(({ id, title }) => ({
          title,
          href: gp2Routing
            .workingGroups({})
            .workingGroup({ workingGroupId: id }).$,
        })),
    },
    {
      title: 'My interest groups',
      icon: noInterestGroupsIcon,
      items: isEnabled('GP2_INTEREST_GROUPS')
        ? interestGroups
            .filter(isCurrentInterestGroup)
            .map(({ id, title }) => ({
              title,
              href: gp2Routing
                .interestGroups({})
                .interestGroup({ interestGroupId: id }).$,
            }))
        : [],
    },
    {
      title: 'My projects',
      icon: projectIcon,
      items: projects
        .filter(({ status }) => status === 'Active')
        .map(({ id, title }) => ({
          title,
          href: gp2Routing.projects({}).project({ projectId: id }).$,
        })),
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <>
      <ul css={listStyles}>
        <li>
          <NavigationLink
            href={gp2Routing.users({}).user({ userId }).$}
            icon={<UserMenuIcon icon={<UserIcon />} />}
          >
            My profile
          </NavigationLink>
        </li>
      </ul>
      {sections.map((section) => (
        <div key={section.title}>
          <Divider />
          <UserMenuSection {...section} />
        </div>
      ))}
    </>
  );
};

export default UserAccountLinks;
