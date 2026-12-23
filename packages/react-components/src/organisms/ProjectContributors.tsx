import { CollaboratingTeam, FundedTeam, ProjectMember } from '@asap-hub/model';
import { css } from '@emotion/react';
import { useState } from 'react';

import { Card, Headline3, Paragraph, Pill, TabButton } from '../atoms';
import { colour } from '../colors';
import {
  TabNav,
  ProjectMembers,
  LinkHeadline,
  CollaboratingTeams,
} from '../molecules';
import { rem } from '../pixels';

const subtitleStyles = css({
  marginTop: rem(24),
  marginBottom: rem(40),
});

const tabsContainerStyles = css({
  display: 'flex',
  borderBottom: `1px solid ${colour.border.tertiary}`,
});

const tabContentStyles = css({
  paddingTop: rem(32),
});

const fundedTeamOnlyStyles = {
  subtitle: css({
    marginTop: rem(16),
    marginBottom: rem(40),
  }),
  // Span the divider across the card padding.
  divider: css({
    borderBottom: `1px solid ${colour.border.tertiary}`,
    marginInline: rem(-24),
  }),
  content: css({
    paddingTop: rem(24),
  }),
  teamHeader: css({
    gap: rem(8),
  }),
};

const membersContentStyles = css({
  paddingTop: rem(20),
});

const teamSectionStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
});

const teamHeaderStyles = css({
  display: 'flex',
  gap: rem(12),
  flexWrap: 'wrap',
});

const teamDescriptionStyles = css({
  color: colour.foreground.tertiary,
  fontSize: rem(16),
  lineHeight: rem(24),
  margin: 0,
});

type ProjectContributorsProps =
  | {
      fundedTeam: FundedTeam;
      collaboratingTeams?: ReadonlyArray<CollaboratingTeam>;
      hideCollaborators?: boolean;
      projectMembers?: never;
    }
  | {
      fundedTeam?: never;
      collaboratingTeams?: never;
      hideCollaborators?: never;
      projectMembers: ReadonlyArray<ProjectMember>;
    };

export const tabs = ['Funded Team', 'Collaborators'] as const;

export type Tabs = (typeof tabs)[number];

const ProjectContributors: React.FC<ProjectContributorsProps> = ({
  fundedTeam,
  collaboratingTeams,
  hideCollaborators = false,
  projectMembers,
}) => {
  const [activeTab, setActiveTab] = useState<Tabs>('Funded Team');

  if (projectMembers) {
    return (
      <Card>
        <div>
          <Headline3 styleAsHeading={5}>Contributors</Headline3>
          <Paragraph noMargin accent="tertiary" styles={subtitleStyles}>
            View the people contributing to this project.
          </Paragraph>
          <div css={membersContentStyles}>
            <ProjectMembers members={projectMembers} />
          </div>
        </div>
      </Card>
    );
  }

  if (!fundedTeam) {
    return null;
  }

  const collaboratorsCount = collaboratingTeams?.length ?? 0;

  const fundedTeamSection = (
    <div css={teamSectionStyles}>
      <div
        css={[
          teamHeaderStyles,
          hideCollaborators && fundedTeamOnlyStyles.teamHeader,
        ]}
      >
        <Pill noMargin>{fundedTeam.teamType}</Pill>
        {fundedTeam.researchTheme && (
          <Pill noMargin>{fundedTeam.researchTheme}</Pill>
        )}
      </div>
      <LinkHeadline
        href={`/network/teams/${fundedTeam.id}`}
        level={3}
        styleAsHeading={6}
      >
        {fundedTeam.displayName}
      </LinkHeadline>
      <p css={teamDescriptionStyles}>{fundedTeam.teamDescription}</p>
    </div>
  );

  if (hideCollaborators) {
    return (
      <Card>
        <div>
          <Headline3 styleAsHeading={5}>Contributors</Headline3>
          <Paragraph
            noMargin
            accent="tertiary"
            styles={fundedTeamOnlyStyles.subtitle}
          >
            View the funded team leading this project.
          </Paragraph>
          <div css={fundedTeamOnlyStyles.divider} />
          <div css={fundedTeamOnlyStyles.content}>{fundedTeamSection}</div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div>
        <Headline3 styleAsHeading={5}>Contributors</Headline3>
        <Paragraph noMargin accent="tertiary" styles={subtitleStyles}>
          View the funded team leading this project and the teams that have
          collaborated on its articles.
        </Paragraph>

        <div css={tabsContainerStyles}>
          <TabNav>
            <TabButton
              active={activeTab === 'Funded Team'}
              onClick={() => setActiveTab('Funded Team')}
            >
              Funded Team
            </TabButton>
            <TabButton
              active={activeTab === 'Collaborators'}
              onClick={() => setActiveTab('Collaborators')}
            >
              Collaborators ({collaboratorsCount})
            </TabButton>
          </TabNav>
        </div>
        <div css={tabContentStyles}>
          {activeTab === 'Funded Team' ? (
            fundedTeamSection
          ) : (
            <CollaboratingTeams collaboratingTeams={collaboratingTeams} />
          )}
        </div>
      </div>
    </Card>
  );
};

export default ProjectContributors;
