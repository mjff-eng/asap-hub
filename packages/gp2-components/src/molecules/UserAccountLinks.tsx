import { gp2 as gp2Model } from '@asap-hub/model';
import { useFlags } from '@asap-hub/react-context';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { Fragment } from 'react';
import { dropdownColumnStyles, dropdownListStyles } from '../dropdown-styles';
import {
  noInterestGroupsIcon,
  projectIcon,
  UserIcon,
  workingGroupIcon,
} from '../icons';
import DropdownDivider from './DropdownDivider';
import DropdownOption from './DropdownOption';
import UserMenuSection from './UserMenuSection';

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
    <div css={dropdownColumnStyles}>
      <ul css={dropdownListStyles}>
        <li>
          <DropdownOption
            href={gp2Routing.users({}).user({ userId }).$}
            icon={<UserIcon />}
          >
            My profile
          </DropdownOption>
        </li>
      </ul>
      {sections.map((section) => (
        <Fragment key={section.title}>
          <DropdownDivider />
          <UserMenuSection {...section} />
        </Fragment>
      ))}
    </div>
  );
};

export default UserAccountLinks;
