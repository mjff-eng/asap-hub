import { AlgoliaClient } from '@asap-hub/algolia';
import { isPIRole, toUserListItem, UserListItemSource } from '@asap-hub/model';
import TeamController from '../../controllers/team.controller';
import logger from '../../utils/logger';
import { indexTeam } from '../teams/algolia-index-team-handler';

const shouldIndexUser = (
  user: Pick<UserListItemSource, 'onboarded' | 'role'>,
): boolean => Boolean(user.onboarded) && user.role !== 'Hidden';

// A team's labCount counts the current labs of its PI members, so the
// team records change whenever a PI's labs do.
export const reindexUser = async (
  algoliaClient: AlgoliaClient<'crn'>,
  teamController: TeamController,
  user: UserListItemSource,
): Promise<void> => {
  if (shouldIndexUser(user)) {
    await algoliaClient.save({ data: toUserListItem(user), type: 'user' });
    logger.info({ userId: user.id }, 'User indexed');
  } else {
    await algoliaClient.remove(user.id);
    logger.info({ userId: user.id }, 'User removed (not indexable)');
  }

  await Promise.all(
    user.teams
      .filter((team) => isPIRole(team.role))
      .map((team) => indexTeam(teamController, algoliaClient, team.id)),
  );
};
