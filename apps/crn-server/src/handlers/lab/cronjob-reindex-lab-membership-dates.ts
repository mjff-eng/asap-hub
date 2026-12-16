import { AlgoliaClient, algoliaSearchClientFactory } from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import { algoliaApiKey, algoliaAppId, algoliaIndex } from '../../config';
import TeamController from '../../controllers/team.controller';
import UserController from '../../controllers/user.controller';
import { getTeamDataProvider } from '../../dependencies/team.dependencies';
import {
  getAssetDataProvider,
  getResearchTagsDataProvider,
  getUserDataProvider,
} from '../../dependencies/users.dependencies';
import logger from '../../utils/logger';
import { sentryWrapper } from '../../utils/sentry-wrapper';
import { reindexUser } from '../user/reindex-user';

// The window reaches back so that the next run also covers the users a
// failed run missed; reindexing a user twice is harmless.
const WINDOW_DAYS = 2;

const startOfUtcDay = (date: Date): string =>
  `${date.toISOString().slice(0, 10)}T00:00:00.000Z`;

export const reindexLabMembershipDatesHandler =
  (
    userController: UserController,
    teamController: TeamController,
    algoliaClient: AlgoliaClient<'crn'>,
  ) =>
  async (): Promise<void> => {
    const today = new Date();
    const windowStart = new Date(today);
    windowStart.setUTCDate(windowStart.getUTCDate() - WINDOW_DAYS);

    const userIds = await userController.fetchUserIdsByLabMembershipDates(
      startOfUtcDay(windowStart),
      startOfUtcDay(today),
    );
    logger.info(
      { userIds },
      'Reindexing users whose lab membership started or ended',
    );

    for (const userId of userIds) {
      try {
        const user = await userController.fetchByIdForAlgoliaList(userId);
        await reindexUser(algoliaClient, teamController, user);
      } catch (error) {
        if (!(error instanceof NotFoundError)) {
          throw error;
        }
        logger.warn({ userId }, 'User not found, skipping');
      }
    }
  };

/* istanbul ignore next */
export const handler = sentryWrapper(
  reindexLabMembershipDatesHandler(
    new UserController(
      getUserDataProvider(),
      getAssetDataProvider(),
      getResearchTagsDataProvider(),
    ),
    new TeamController(getTeamDataProvider()),
    algoliaSearchClientFactory({ algoliaApiKey, algoliaAppId, algoliaIndex }),
  ),
);
