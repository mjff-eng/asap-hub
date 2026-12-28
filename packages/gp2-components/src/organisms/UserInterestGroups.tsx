import { gp2 } from '@asap-hub/model';
import {
  InterestGroupsIcon,
  MembershipCard,
  MembershipName,
  ResponsiveTable,
  ResponsiveTableColumn,
  utils,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';

type UserInterestGroup = gp2.UserResponse['interestGroups'][number];

const columns: ReadonlyArray<ResponsiveTableColumn<UserInterestGroup>> = [
  {
    key: 'name',
    title: 'Name',
    render: ({ id, title }) => (
      <MembershipName
        icon={<InterestGroupsIcon />}
        href={
          gp2Routing.interestGroups({}).interestGroup({ interestGroupId: id }).$
        }
      >
        {title}
      </MembershipName>
    ),
  },
  {
    key: 'role',
    title: 'Role',
    width: '30%',
    render: ({ role }) => role,
  },
];

type UserInterestGroupsProps = Pick<gp2.UserResponse, 'interestGroups'>;

const UserInterestGroups: React.FC<UserInterestGroupsProps> = ({
  interestGroups,
}) => {
  const [active, past] = utils.splitListBy(
    interestGroups,
    (interestGroup) => interestGroup.active && !interestGroup.inactiveSinceDate,
  );

  return (
    <MembershipCard
      title="Interest Groups"
      description="Interest groups allow teams to share findings with other teams about topics of interest. Find out the membership status of this member."
      tabs={[
        {
          tabTitle: `Active (${active.length})`,
          items: active,
          empty: 'No active memberships.',
        },
        {
          tabTitle: `Past (${past.length})`,
          items: past,
          empty: 'No past memberships.',
        },
      ]}
    >
      {({ data }) => (
        <ResponsiveTable
          columns={columns}
          rows={data}
          getRowKey={({ id }) => id}
          testId="interest-groups-membership-table"
        />
      )}
    </MembershipCard>
  );
};

export default UserInterestGroups;
