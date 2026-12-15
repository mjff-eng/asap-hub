import { disable, enable } from '@asap-hub/flags';

import { formatAboutGroupPosition, getAboutGroup } from '../about-group';

describe('getAboutGroup', () => {
  beforeEach(() => {
    enable('ABOUT_ASAP_TABS');
  });

  it('returns the CNS Quest group for a CNS Quest member', () => {
    expect(getAboutGroup({ isCnsQuestMember: true })).toBe('cnsQuest');
  });

  it('returns the Scientific Advisory Board group for one of its members', () => {
    expect(getAboutGroup({ isScientificAdvisoryBoardMember: true })).toBe(
      'scientificAdvisoryBoard',
    );
  });

  it('prefers the Scientific Advisory Board for a member of both groups', () => {
    expect(
      getAboutGroup({
        isCnsQuestMember: true,
        isScientificAdvisoryBoardMember: true,
      }),
    ).toBe('scientificAdvisoryBoard');
  });

  it('returns no group for other users', () => {
    expect(
      getAboutGroup({
        isCnsQuestMember: false,
        isScientificAdvisoryBoardMember: false,
      }),
    ).toBeUndefined();
    expect(getAboutGroup({})).toBeUndefined();
  });

  it('returns no group when ABOUT_ASAP_TABS is disabled', () => {
    disable('ABOUT_ASAP_TABS');

    expect(
      getAboutGroup({
        isCnsQuestMember: true,
        isScientificAdvisoryBoardMember: true,
      }),
    ).toBeUndefined();
  });
});

describe('formatAboutGroupPosition', () => {
  it('joins the job title and the group label', () => {
    expect(formatAboutGroupPosition('Director', 'CNS Quest')).toBe(
      'Director, CNS Quest',
    );
  });

  it('returns only the group label when there is no job title', () => {
    expect(formatAboutGroupPosition(undefined, 'CNS Quest')).toBe('CNS Quest');
  });
});
