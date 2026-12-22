import { gp2 as gp2Model } from '@asap-hub/model';
import {
  colour,
  MembershipCard,
  MembershipName,
  pixels,
  ResponsiveTable,
  ResponsiveTableColumn,
  utils,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { projectIcon, UserIcon } from '../icons';
import { mobileQuery } from '../layout';
import StatusPill from '../molecules/StatusPill';

type InterestGroupProjectsCardProps = Pick<
  gp2Model.InterestGroupResponse,
  'projects'
>;

const { rem } = pixels;
const { getCounterString } = utils;

export const PROJECTS_TRUNCATE_FROM = 5;
const MEMBERS_COLUMN_WIDTH = rem(152);
const STATUS_COLUMN_WIDTH = rem(120);

const membersStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
});

const membersIconStyles = css({
  display: 'inline-flex',
  flexShrink: 0,
  [mobileQuery]: {
    display: 'none',
  },
});

const columns: ReadonlyArray<
  ResponsiveTableColumn<gp2Model.InterestGroupProject>
> = [
  {
    key: 'name',
    title: 'Project Name',
    render: ({ id, title }) => (
      <MembershipName
        icon={projectIcon}
        href={gp2Routing.projects({}).project({ projectId: id }).$}
      >
        {title}
      </MembershipName>
    ),
  },
  {
    key: 'members',
    title: 'Members',
    width: MEMBERS_COLUMN_WIDTH,
    render: ({ membersCount }) => (
      <span css={membersStyles}>
        <span css={membersIconStyles}>
          <UserIcon color={colour.foreground.tertiary} />
        </span>
        {getCounterString(membersCount ?? 0, 'member')}
      </span>
    ),
  },
  {
    key: 'status',
    title: 'Status',
    width: STATUS_COLUMN_WIDTH,
    render: ({ status }) => <StatusPill status={status} noMargin />,
  },
];

const InterestGroupProjectsCard: React.FC<InterestGroupProjectsCardProps> = ({
  projects,
}) => (
  <MembershipCard
    title={`Related Projects (${projects.length})`}
    description="Find project associated with this interest group."
    items={projects}
    empty="No related projects."
    truncateFrom={PROJECTS_TRUNCATE_FROM}
  >
    {({ data }) => (
      <ResponsiveTable
        columns={columns}
        rows={data}
        getRowKey={({ id }) => id}
        getToggleLabel={({ title }, expanded) =>
          `${expanded ? 'Hide' : 'Show'} details for ${title}`
        }
        testId="interest-group-projects"
      />
    )}
  </MembershipCard>
);

export default InterestGroupProjectsCard;
