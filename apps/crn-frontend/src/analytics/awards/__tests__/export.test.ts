import { TeamAwardsDataObject } from '@asap-hub/model';
import { teamAwardsToCSV } from '../export';

describe('teamAwardsToCSV', () => {
  it('handles data with users', () => {
    const data = {
      teamId: '1',
      teamName: 'Team 1',
      isTeamInactive: false,
      teamAwardsCount: 8,
      timeRange: 'last-year',
      users: [
        { id: 'user1', name: 'User 1', awardsCount: 5 },
        { id: 'user2', name: 'User 2', awardsCount: 3 },
      ],
    } as TeamAwardsDataObject;

    expect(teamAwardsToCSV(data)).toEqual([
      {
        'Team Name': 'Team 1',
        'Team Status': 'Active',
        'User Name': 'User 1',
        'No.of Awards': '5',
      },
      {
        'Team Name': 'Team 1',
        'Team Status': 'Active',
        'User Name': 'User 2',
        'No.of Awards': '3',
      },
    ]);
  });

  it('handles data with inactive team', () => {
    const data = {
      teamId: '1',
      teamName: 'Team 1',
      isTeamInactive: true,
      teamAwardsCount: 2,
      timeRange: 'last-year' as const,
      users: [{ id: 'user1', name: 'User 1', awardsCount: 2 }],
    };

    expect(teamAwardsToCSV(data)).toEqual([
      {
        'Team Name': 'Team 1',
        'Team Status': 'Inactive',
        'User Name': 'User 1',
        'No.of Awards': '2',
      },
    ]);
  });

  it('handles data with no users', () => {
    const data = {
      teamId: '1',
      teamName: 'Team 1',
      isTeamInactive: false,
      teamAwardsCount: 0,
      timeRange: 'last-year' as const,
      users: [],
    };

    expect(teamAwardsToCSV(data)).toEqual([
      {
        'Team Name': 'Team 1',
        'Team Status': 'Active',
        'User Name': '',
        'No.of Awards': '0',
      },
    ]);
  });
});
