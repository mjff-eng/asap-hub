import React from 'react';
import { css } from '@emotion/react';
import { TeamResponse, ProjectStatus } from '@asap-hub/model';

import { Paragraph, Pill } from '../atoms';
import { LinkHeadline, TabbedCard } from '../molecules';
import { getStatusPillAccent } from './ProjectCard';
import { rem } from '../pixels';
import { getProjectRoute } from '../utils';

const styles = {
  header: css({
    display: 'flex',
    gap: rem(8),
    flexWrap: 'wrap',
    marginBottom: rem(16),
  }),
  title: css({
    marginBottom: rem(16),
  }),
  description: css({
    marginTop: 0,
  }),
  content: css({
    paddingTop: rem(28),
  }),
};

type ProjectData = {
  teamType: TeamResponse['teamType'];
  projectTitle: string;
  projectSummary?: string;
  linkedProjectId: string;
  projectStatus?: TeamResponse['projectStatus'];
  supplementGrant?: TeamResponse['supplementGrant'];
  researchTheme?: string;
  resourceType?: string;
  projectType?: TeamResponse['projectType'];
};

type TeamProjectsCardProps = Pick<
  TeamResponse,
  | 'teamType'
  | 'projectTitle'
  | 'projectSummary'
  | 'linkedProjectId'
  | 'projectStatus'
  | 'supplementGrant'
  | 'researchTheme'
  | 'resourceType'
  | 'projectType'
> & {
  readonly isAsapTeam?: boolean;
};

const TeamProjectsCard: React.FC<TeamProjectsCardProps> = ({
  teamType,
  projectTitle,
  projectSummary,
  linkedProjectId,
  projectStatus,
  supplementGrant,
  researchTheme,
  resourceType,
  projectType,
  isAsapTeam = false,
}) => {
  if (!projectTitle || !linkedProjectId) {
    return null;
  }

  const projectData: ProjectData = {
    teamType,
    projectTitle,
    projectSummary,
    linkedProjectId,
    projectStatus,
    supplementGrant,
    researchTheme,
    resourceType,
    projectType,
  };

  return (
    <TabbedCard
      title={isAsapTeam ? 'Project' : 'Projects'}
      description={
        <Paragraph accent="tertiary" noMargin>
          {isAsapTeam
            ? 'Explore the project Team ASAP leads.'
            : 'Explore projects where a team has received funding.'}
        </Paragraph>
      }
      hideTabs={isAsapTeam}
      tabs={[
        {
          tabTitle: 'Funded',
          items: [projectData],
          truncateFrom: undefined,
          disabled: false,
          empty: (
            <Paragraph accent="tertiary">
              There are no funded projects.
            </Paragraph>
          ),
        },
      ]}
    >
      {({ data }) => {
        const project = data[0];
        if (!project) return null;

        // If supplement grant exists, only display its description
        // Otherwise, display the original grant description (projectSummary maps to originalGrant)
        const description = project.supplementGrant
          ? project.supplementGrant.description ?? ''
          : project.projectSummary ?? '';

        const projectRoute = project.projectType
          ? getProjectRoute({
              projectId: project.linkedProjectId,
              projectType: project.projectType,
            })
          : undefined;

        return (
          <div css={styles.content}>
            <div css={styles.header}>
              {project.projectStatus && (
                <Pill
                  accent={getStatusPillAccent(
                    project.projectStatus as ProjectStatus,
                  )}
                  noMargin
                >
                  {project.projectStatus}
                </Pill>
              )}
              <Pill noMargin>{project.projectType}</Pill>
              {project.projectType === 'Discovery Project' &&
                project.researchTheme && (
                  <Pill noMargin>{project.researchTheme}</Pill>
                )}
              {project.projectType === 'Resource Project' &&
                project.resourceType && (
                  <Pill noMargin>{project.resourceType}</Pill>
                )}
            </div>

            <div css={styles.title}>
              <LinkHeadline href={projectRoute} level={4}>
                {project.projectTitle}
              </LinkHeadline>
            </div>

            {description && (
              <div css={styles.description}>
                <Paragraph noMargin accent="tertiary">
                  {description}
                </Paragraph>
              </div>
            )}
          </div>
        );
      }}
    </TabbedCard>
  );
};

export default TeamProjectsCard;
