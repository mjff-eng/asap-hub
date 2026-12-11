import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { toInterestGroupCardProps } from '../utils';

describe('toInterestGroupCardProps', () => {
  it('maps an interest group to the card props', () => {
    const interestGroup = gp2Fixtures.createInterestGroupResponse({
      id: 'ig-1',
      title: 'Polygenic Risk',
      shortDescription: 'A short description.',
      active: false,
      tags: [{ id: 't1', name: 'GBA' }],
      googleDrive: 'https://drive.google.com/ig-1',
      leaders: [
        {
          userId: 'u1',
          firstName: 'Ana',
          lastName: 'Souza',
          displayName: 'Ana Souza',
          avatarUrl: 'https://example.com/ana.png',
          role: 'Chair',
          inactiveSinceDate: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    expect(toInterestGroupCardProps(interestGroup)).toEqual({
      id: 'ig-1',
      title: 'Polygenic Risk',
      shortDescription: 'A short description.',
      active: false,
      tags: [{ id: 't1', name: 'GBA' }],
      googleDrive: 'https://drive.google.com/ig-1',
      leaders: [
        {
          id: 'u1',
          firstName: 'Ana',
          lastName: 'Souza',
          displayName: 'Ana Souza',
          avatarUrl: 'https://example.com/ana.png',
          inactiveSinceDate: '2026-01-01T00:00:00.000Z',
        },
      ],
    });
  });

  it('keeps the drive link out when the interest group has none', () => {
    const interestGroup = gp2Fixtures.createInterestGroupResponse({
      googleDrive: undefined,
    });

    expect(toInterestGroupCardProps(interestGroup).googleDrive).toBeUndefined();
  });
});
