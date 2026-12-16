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
  text,
  utils,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { useState } from 'react';
import { projectIcon, usersIcon } from '../icons';
import { mobileQuery } from '../layout';
import IconWithLabel from '../molecules/IconWithLabel';
import StatusPill from '../molecules/StatusPill';

type InterestGroupProjectsCardProps = Pick<
  gp2Model.InterestGroupResponse,
  'projects'
>;

const { rem } = pixels;
const { getCounterString } = utils;

export const PROJECTS_TRUNCATE_FROM = 5;

const tableStyles = css({
  width: '100%',
  marginTop: rem(16),
  borderCollapse: 'collapse',
  'th, td': {
    padding: `${rem(12)} ${rem(16)} ${rem(12)} 0`,
    textAlign: 'left',
    verticalAlign: 'middle',
  },
  'th:last-of-type, td:last-of-type': {
    paddingRight: 0,
  },
  'tbody tr:not(:last-of-type)': {
    borderBottom: `1px solid ${colour.border.tertiary}`,
  },
  [mobileQuery]: {
    'th:nth-of-type(2), td:nth-of-type(2)': {
      display: 'none',
    },
  },
});

const headingStyles = css(text.headlineStyles['body/bold']);

const nameStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  overflowWrap: 'anywhere',
});

const iconStyles = css({
  display: 'inline-flex',
  flexShrink: 0,
});

const membersStyles = css({
  color: colour.foreground.tertiary,
  whiteSpace: 'nowrap',
});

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
          <table css={tableStyles}>
            <thead>
              <tr>
                <th css={headingStyles}>Project Name</th>
                <th css={headingStyles}>Members</th>
                <th css={headingStyles}>Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleProjects.map(({ id, title, membersCount, status }) => (
                <tr key={id}>
                  <td>
                    <span css={nameStyles}>
                      <span css={iconStyles}>{projectIcon}</span>
                      <Link
                        href={
                          gp2Routing.projects({}).project({ projectId: id }).$
                        }
                      >
                        {title}
                      </Link>
                    </span>
                  </td>
                  <td css={membersStyles}>
                    <IconWithLabel noMargin icon={usersIcon}>
                      {getCounterString(membersCount, 'member')}
                    </IconWithLabel>
                  </td>
                  <td>
                    <StatusPill status={status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
        <Paragraph accent="tertiary" noMargin>
          No related projects.
        </Paragraph>
      )}
    </Card>
  );
};

export default InterestGroupProjectsCard;
