import { isEnabled } from '@asap-hub/flags';
import { ArticleItem, ASAP_TEAM_NAME, ProjectDetail } from '@asap-hub/model';
import { css } from '@emotion/react';
import {
  AboutAsapCard,
  ProfileExpertiseAndResources,
  ProjectDetailOverview,
  ProjectContributors,
  ProjectAims,
} from '../organisms';
import { CtaCard } from '../molecules';
import { createMailTo } from '../mail';
import { pageSectionGap } from '../layout';

const styles = css({
  display: 'grid',
  gridRowGap: pageSectionGap,
});

type ProjectDetailAboutProps = ProjectDetail & {
  readonly pointOfContactEmail?: string;
  readonly fetchArticles: (
    aimId: string,
  ) => Promise<ReadonlyArray<ArticleItem>>;
  readonly seeMilestonesHref?: string;
};

const ProjectDetailAbout: React.FC<ProjectDetailAboutProps> = (project) => {
  const { pointOfContactEmail, fetchArticles, seeMilestonesHref } = project;
  const isTeamAsapProject =
    isEnabled('ABOUT_ASAP_TABS') &&
    project.projectType === 'Resource Project' &&
    project.fundedTeam?.displayName === ASAP_TEAM_NAME;

  return (
    <div css={styles}>
      {/* Overview Section */}
      {isTeamAsapProject ? (
        <AboutAsapCard />
      ) : (
        <ProjectDetailOverview
          originalGrant={{
            originalGrant: project.originalGrant ?? '',
            proposalId: project.originalGrantProposalId,
          }}
          supplementGrant={project.supplementGrant}
        />
      )}

      {/* Tags Section */}
      {project.tags && project.tags.length > 0 && (
        <ProfileExpertiseAndResources
          hideExpertiseAndResources
          tags={project.tags.map((tag) => ({ id: tag, name: tag }))}
        />
      )}

      <ProjectAims
        originalGrantAims={project.originalGrantAims ?? []}
        supplementGrantAims={project.supplementGrant?.aims ?? []}
        fetchArticles={fetchArticles}
        seeMilestonesHref={seeMilestonesHref}
      />

      {/* Contributors Section */}
      {project.projectType === 'Discovery Project' && (
        <ProjectContributors
          fundedTeam={project.fundedTeam}
          collaboratingTeams={project.collaboratingTeams}
        />
      )}

      {project.projectType === 'Resource Project' &&
        project.isTeamBased &&
        project.fundedTeam && (
          <ProjectContributors
            fundedTeam={project.fundedTeam}
            collaboratingTeams={project.collaboratingTeams}
            hideCollaborators={isTeamAsapProject}
          />
        )}

      {project.projectType === 'Resource Project' &&
        !project.isTeamBased &&
        project.members && (
          <ProjectContributors projectMembers={project.members} />
        )}

      {project.projectType === 'Trainee Project' && (
        <ProjectContributors projectMembers={project.members} />
      )}

      {/* Contact CTA Card */}
      {pointOfContactEmail && project.status === 'Active' && (
        <CtaCard
          href={createMailTo(pointOfContactEmail)}
          buttonText="Contact"
          displayCopy
        >
          <strong>Have additional questions?</strong>
          <br /> Members are here to help.
        </CtaCard>
      )}
    </div>
  );
};

export default ProjectDetailAbout;
