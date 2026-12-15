import { isEnabled } from '@asap-hub/flags';
import { UserResponse } from '@asap-hub/model';

// The groups listed on the Who's Involved tab of the About ASAP page whose
// members get a simplified profile.
export type AboutGroup = 'cnsQuest' | 'scientificAdvisoryBoard';

type AboutGroupDetails = {
  // Shown after the job title in the profile header.
  profileLabel: string;
  // Shown after the job title in the people list.
  listLabel: string;
  cardTitle: string;
  cardDescription: string;
  // Id of the group's card on the Who's Involved tab.
  membersAnchorId: string;
};

export const aboutGroups: Record<AboutGroup, AboutGroupDetails> = {
  scientificAdvisoryBoard: {
    profileLabel: 'Scientific Advisory Board',
    listLabel: 'Scientific Advisory Board',
    cardTitle: 'About the Scientific Advisory Board',
    cardDescription:
      'External scientists who advise ASAP on research strategy and priorities.',
    membersAnchorId: 'scientific-advisory-board-members',
  },
  cnsQuest: {
    profileLabel: 'CNS Quest',
    listLabel: 'CNS Quest Team',
    cardTitle: 'About the CNS Quest team',
    cardDescription:
      "The team from CNS Quest, the wider initiative ASAP sits within, covering central nervous system conditions beyond Parkinson's.",
    membersAnchorId: 'cns-quest-members',
  },
};

// A user in both groups is shown as a Scientific Advisory Board member, the
// group listed first on the Who's Involved tab.
export const getAboutGroup = ({
  isCnsQuestMember,
  isScientificAdvisoryBoardMember,
}: Pick<UserResponse, 'isCnsQuestMember' | 'isScientificAdvisoryBoardMember'>):
  | AboutGroup
  | undefined => {
  if (!isEnabled('ABOUT_ASAP_TABS')) {
    return undefined;
  }
  if (isScientificAdvisoryBoardMember) {
    return 'scientificAdvisoryBoard';
  }
  return isCnsQuestMember ? 'cnsQuest' : undefined;
};

export const formatAboutGroupPosition = (
  jobTitle: string | undefined,
  label: string,
): string => [jobTitle, label].filter(Boolean).join(', ');
