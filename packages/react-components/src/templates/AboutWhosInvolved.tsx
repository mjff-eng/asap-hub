import { css } from '@emotion/react';
import { DiscoverResponse } from '@asap-hub/model';
import { useLocation } from 'react-router';

import { Link, Paragraph } from '../atoms';
import { mailToSupport } from '../mail';
import { AboutMembersCard, MeetAsapTeam } from '../organisms';
import { aboutGroups } from '../utils/about-group';
import { useScrollToHash } from '../routing';
import { rem } from '../pixels';

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
});

type AboutWhosInvolvedProps = Pick<
  DiscoverResponse,
  'asapAreas' | 'scientificAdvisoryBoard' | 'cnsQuestMembers'
>;

const AboutWhosInvolved: React.FC<AboutWhosInvolvedProps> = ({
  asapAreas,
  scientificAdvisoryBoard,
  cnsQuestMembers,
}) => {
  useScrollToHash();
  const { search } = useLocation();
  const initialAreaId = new URLSearchParams(search).get('area') ?? undefined;

  return (
    <div css={containerStyles}>
      <MeetAsapTeam areas={asapAreas} initialAreaId={initialAreaId} />
      <div id={aboutGroups.scientificAdvisoryBoard.membersAnchorId}>
        <AboutMembersCard
          title="Meet the Scientific Advisory Board"
          description="External scientists who advise ASAP on research strategy and priorities."
          members={scientificAdvisoryBoard}
        />
      </div>
      <div id={aboutGroups.cnsQuest.membersAnchorId}>
        <AboutMembersCard
          title="Meet the CNS Quest Team"
          description="CNS Quest is the wider initiative ASAP sits within, covering central nervous system conditions beyond Parkinson's."
          members={cnsQuestMembers}
        />
      </div>
      <Paragraph accent="tertiary" noMargin>
        If you're facing a technical issue with the Hub, our team is happy to
        help! <Link href={mailToSupport()}>Contact tech support</Link>.
      </Paragraph>
    </div>
  );
};

export default AboutWhosInvolved;
