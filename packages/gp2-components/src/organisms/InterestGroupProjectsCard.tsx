import { gp2 as gp2Model } from '@asap-hub/model';
import {
  Button,
  Card,
  chevronDownIcon,
  chevronUpIcon,
  colour,
  Headline3,
  Link,
  Paragraph,
  pixels,
  ResponsiveTable,
  ResponsiveTableColumn,
  utils,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { useState } from 'react';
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

const tableStyles = css({
  marginTop: rem(16),
});

const iconLabelStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  overflowWrap: 'anywhere',
});

const iconStyles = css({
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
      <span css={iconLabelStyles}>
        <span css={iconStyles}>{projectIcon}</span>
        <Link href={gp2Routing.projects({}).project({ projectId: id }).$}>
          {title}
        </Link>
      </span>
    ),
  },
  {
    key: 'members',
    title: 'Members',
    width: rem(234),
    render: ({ membersCount }) => (
      <span css={iconLabelStyles}>
        <span css={iconStyles}>
          <UserIcon />
        </span>
        {getCounterString(membersCount ?? 0, 'member')}
      </span>
    ),
  },
  {
    key: 'status',
    title: 'Status',
    width: rem(202),
    render: ({ status }) => <StatusPill status={status} />,
  },
];

const showMoreStyles = css({
  display: 'flex',
  justifyContent: 'center',
  borderTop: `1px solid ${colour.border.tertiary}`,
  paddingTop: rem(16),
  marginTop: rem(16),
});

const showMoreLabelStyles = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(8),
});

const InterestGroupProjectsCard: React.FC<InterestGroupProjectsCardProps> = ({
  projects,
}) => {
  const [showMore, setShowMore] = useState(false);
  const visibleProjects = showMore
    ? projects
    : projects.slice(0, PROJECTS_TRUNCATE_FROM);

  return (
    <Card>
      <Headline3 styleAsHeading={5}>
        Related Projects ({projects.length})
      </Headline3>
      <Paragraph accent="tertiary">
        Find project associated with this interest group.
      </Paragraph>
      {projects.length ? (
        <>
          <div css={tableStyles}>
            <ResponsiveTable
              columns={columns}
              rows={visibleProjects}
              getRowKey={({ id }) => id}
              getToggleLabel={({ title }, expanded) =>
                `${expanded ? 'Hide' : 'Show'} details for ${title}`
              }
              testId="interest-group-projects"
            />
          </div>
          {projects.length > PROJECTS_TRUNCATE_FROM && (
            <div css={showMoreStyles}>
              <Button linkStyle onClick={() => setShowMore(!showMore)}>
                <span css={showMoreLabelStyles}>
                  View {showMore ? 'Less' : 'More'}
                  {showMore ? chevronUpIcon : chevronDownIcon}
                </span>
              </Button>
            </div>
          )}
        </>
      ) : (
        <Paragraph noMargin>No related projects.</Paragraph>
      )}
    </Card>
  );
};

export default InterestGroupProjectsCard;
