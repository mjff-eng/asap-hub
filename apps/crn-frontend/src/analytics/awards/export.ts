import { CSVValue } from '@asap-hub/frontend-utils';
import { TeamAwardsDataObject } from '@asap-hub/model';

type AwardsRowCSV = Record<string, CSVValue>;

export const teamAwardsToCSV = (data: TeamAwardsDataObject): AwardsRowCSV[] => {
  const userRows: AwardsRowCSV[] = [];

  // If there are users, create a row for each user
  if (data.users && data.users.length > 0) {
    data.users.forEach((user) => {
      userRows.push({
        'Team Name': data.teamName,
        'Team Status': data.isTeamInactive ? 'Inactive' : 'Active',
        'User Name': user.name,
        'No.of Awards': user.awardsCount.toString(),
      });
    });
  } else {
    // If no users, create a placeholder entry
    userRows.push({
      'Team Name': data.teamName,
      'Team Status': data.isTeamInactive ? 'Inactive' : 'Active',
      'User Name': '',
      'No.of Awards': '0',
    });
  }

  return userRows;
};
