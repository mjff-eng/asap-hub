import React, { ComponentProps, useMemo } from 'react';
import { css } from '@emotion/react';
import { isEnabled } from '@asap-hub/flags';
import { TeamResponse } from '@asap-hub/model';
import { about } from '@asap-hub/routing';

import { Link } from '../atoms';
import { arrowRightIcon } from '../icons';
import {
  AboutAsapCard,
  AboutMembersCard,
  ProfileExpertiseAndResources,
  TeamLabsCard,
  TeamMembersTabbedCard,
  TeamProfileOverview,
  TeamProjectsCard,
  TeamResourcesCard,
} from '../organisms';
import { CtaCard } from '../molecules';
import { createMailTo } from '../mail';
import { pageSectionGap } from '../layout';
import { getTeamMembersByStatus } from '../utils';

const styles = css({
  display: 'grid',
  gridRowGap: pageSectionGap,
});

const membersCardStyles = css({
  overflow: 'hidden',
});

type TeamProfileAboutProps = ComponentProps<typeof TeamProfileOverview> &
  ComponentProps<typeof ProfileExpertiseAndResources> &
  Pick<
    TeamResponse,
    | 'pointOfContact'
    | 'members'
    | 'inactiveSince'
    | 'supplementGrant'
    | 'teamStatus'
    | 'teamType'
    | 'projectTitle'
    | 'projectSummary'
    | 'linkedProjectId'
    | 'projectStatus'
    | 'tags'
    | 'researchTheme'
    | 'resourceType'
    | 'labs'
    | 'projectType'
    | 'resourceTitle'
    | 'resourceDescription'
    | 'resourceButtonCopy'
    | 'resourceContactEmail'
    | 'resourceLink'
  > & {
    isAsapTeam: boolean;
    teamGroupsCard?: React.ReactNode;
    readonly teamListElementId: string;
  };

const TeamProfileAbout: React.FC<TeamProfileAboutProps> = ({
  inactiveSince,
  tags,
  projectTitle,
  projectSummary,
  linkedProjectId,
  projectStatus,
  supplementGrant,
  pointOfContact,
  members,
  teamGroupsCard,
  teamListElementId,
  teamStatus,
  teamType,
  teamDescription,
  researchTheme,
  resourceType,
  projectType,
  labs,
  resourceTitle,
  resourceDescription,
  resourceButtonCopy,
  resourceContactEmail,
  resourceLink,
  isAsapTeam,
}) => {
  const showAsapTeamLayout = isEnabled('ABOUT_ASAP_TABS') && isAsapTeam;
  const { activeMembers } = useMemo(
    () => getTeamMembersByStatus(members, Boolean(inactiveSince)),
    [members, inactiveSince],
  );
  const showTeamOverview = Boolean(teamDescription);
  const showProjectsCard = Boolean(projectTitle) && Boolean(linkedProjectId);
  const showLabsCard = Boolean(labs?.length) && !isAsapTeam;
  const showTeamGroupsCard = teamType !== 'Resource Team' && teamGroupsCard;
  const showResourcesCard = teamType === 'Resource Team';
  const showContactCta = pointOfContact && teamStatus === 'Active';

  return (
    <div css={styles}>
      {showAsapTeamLayout && <AboutAsapCard />}
      {!showAsapTeamLayout && showTeamOverview && (
        <TeamProfileOverview
          tags={tags}
          teamDescription={teamDescription}
          teamType={teamType}
          researchTheme={researchTheme}
          resourceType={resourceType}
        />
      )}
      {showResourcesCard && (
        <TeamResourcesCard
          resourceTitle={resourceTitle}
          resourceDescription={resourceDescription}
          resourceButtonCopy={resourceButtonCopy}
          resourceContactEmail={resourceContactEmail}
          resourceLink={resourceLink}
        />
      )}
      {showProjectsCard && (
        <TeamProjectsCard
          teamType={teamType}
          projectType={projectType}
          projectTitle={projectTitle}
          projectSummary={projectSummary}
          linkedProjectId={linkedProjectId}
          projectStatus={projectStatus}
          supplementGrant={supplementGrant}
          researchTheme={researchTheme}
          resourceType={resourceType}
          isAsapTeam={showAsapTeamLayout}
        />
      )}
      {showLabsCard && (
        <TeamLabsCard labs={labs} isTeamActive={teamStatus === 'Active'} />
      )}
      <section id={teamListElementId} css={membersCardStyles}>
        {showAsapTeamLayout ? (
          <AboutMembersCard
            title={`Members (${activeMembers.length})`}
            titleAction={
              <Link
                buttonStyle
                small
                noMargin
                href={about({}).whosInvolved({}).$}
              >
                See the team by area
                {arrowRightIcon}
              </Link>
            }
            members={activeMembers}
            getSecondLine={({ roles }) => roles.join(', ')}
            limit={8}
          />
        ) : (
          <TeamMembersTabbedCard
            title="Team Members"
            members={members}
            isTeamInactive={Boolean(inactiveSince)}
          />
        )}
      </section>

      {showTeamGroupsCard}

      {showContactCta && (
        <CtaCard
          href={createMailTo(pointOfContact)}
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

export default TeamProfileAbout;
