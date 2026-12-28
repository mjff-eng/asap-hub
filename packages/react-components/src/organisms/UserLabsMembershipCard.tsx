import { UserLabMembership } from '@asap-hub/model';
import { network } from '@asap-hub/routing';
import { css } from '@emotion/react';

import { formatDateToTimezone, weekdayShortDateFormat } from '../date';
import { DiscoveryTeamIcon, LabIcon, ResourceTeamIcon } from '../icons';
import {
  MembershipCard,
  MembershipName,
  ResponsiveTable,
  ResponsiveTableColumn,
} from '../molecules';
import { rem } from '../pixels';
import { splitListBy } from '../utils';

const teamListStyles = css({ display: 'grid', rowGap: rem(8) });

export type LabMembership = UserLabMembership;

const labColumn = (userId: string): ResponsiveTableColumn<LabMembership> => ({
  key: 'lab',
  title: 'Lab',
  render: ({ name, labPrincipalInvestigatorId }) => (
    <MembershipName
      icon={<LabIcon />}
      subtitle={
        labPrincipalInvestigatorId === userId
          ? 'Lead PI of this lab'
          : undefined
      }
    >
      {name}
    </MembershipName>
  ),
});

const teamColumn: ResponsiveTableColumn<LabMembership> = {
  key: 'team',
  title: 'Team',
  width: '30%',
  render: ({ teams = [] }) =>
    teams.length ? (
      <div css={teamListStyles}>
        {teams.map((team) => (
          <MembershipName
            key={team.id}
            icon={
              team.teamType === 'Resource Team' ? (
                <ResourceTeamIcon />
              ) : (
                <DiscoveryTeamIcon />
              )
            }
            href={network({}).teams({}).team({ teamId: team.id }).$}
          >
            {team.displayName}
          </MembershipName>
        ))}
      </div>
    ) : null,
};

const dateLeftColumn: ResponsiveTableColumn<LabMembership> = {
  key: 'dateLeft',
  title: 'Date left',
  width: '30%',
  render: ({ inactiveSinceDate }) =>
    inactiveSinceDate
      ? formatDateToTimezone(inactiveSinceDate, weekdayShortDateFormat)
      : null,
};

type LabsMembershipCardProps = {
  readonly labs: ReadonlyArray<LabMembership>;
  readonly userId: string;
  readonly userAlumni: boolean;
};

const UserLabsMembershipCard: React.FC<LabsMembershipCardProps> = ({
  labs,
  userId,
  userAlumni,
}) => {
  const [former, current] = splitListBy(
    labs,
    (lab) => userAlumni || !!lab.inactiveSinceDate,
  );
  const currentColumns = [labColumn(userId), teamColumn];
  const formerColumns = [...currentColumns, dateLeftColumn];

  return (
    <MembershipCard
      title="Labs"
      description="View the labs this member belongs to and connect directly with their principal investigators."
      activeTabIndex={userAlumni ? 1 : 0}
      tabs={[
        {
          tabTitle: `Current (${current.length})`,
          items: current,
          empty: 'No current labs.',
        },
        {
          tabTitle: `Former (${former.length})`,
          items: former,
          empty: 'No former labs.',
        },
      ]}
    >
      {({ data, activeTabIndex }) => (
        <ResponsiveTable
          columns={activeTabIndex === 1 ? formerColumns : currentColumns}
          rows={data}
          getRowKey={(lab) => lab.id}
          testId="labs-membership-table"
        />
      )}
    </MembershipCard>
  );
};

export default UserLabsMembershipCard;
