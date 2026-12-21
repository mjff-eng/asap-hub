import { NotFoundError } from '@asap-hub/errors';
import { reindexLabMembershipDatesHandler } from '../../../src/handlers/lab/cronjob-reindex-lab-membership-dates';
import { getTeamResponse } from '../../fixtures/teams.fixtures';
import { getUserListItemResponse } from '../../fixtures/users.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { teamControllerMock } from '../../mocks/team.controller.mock';
import { userControllerMock } from '../../mocks/user.controller.mock';

jest.mock('../../../src/utils/logger');

describe('Lab membership dates reindex', () => {
  const algoliaSearchClientMock = getAlgoliaSearchClientMock();
  const handler = reindexLabMembershipDatesHandler(
    userControllerMock,
    teamControllerMock,
    algoliaSearchClientMock,
  );

  const userWithoutPITeams = (id: string) => ({
    ...getUserListItemResponse(),
    id,
    teams: [],
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-15T00:05:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  test('Should look for memberships that started or ended from two days ago to today', async () => {
    userControllerMock.fetchUserIdsByLabMembershipDates.mockResolvedValueOnce(
      [],
    );

    await handler();

    expect(
      userControllerMock.fetchUserIdsByLabMembershipDates,
    ).toHaveBeenCalledWith(
      '2026-12-13T00:00:00.000Z',
      '2026-12-15T00:00:00.000Z',
    );
  });

  test('Should reindex every user whose lab membership started or ended', async () => {
    userControllerMock.fetchUserIdsByLabMembershipDates.mockResolvedValueOnce([
      'user-started',
      'user-ended',
    ]);
    userControllerMock.fetchByIdForAlgoliaList
      .mockResolvedValueOnce(userWithoutPITeams('user-started'))
      .mockResolvedValueOnce(userWithoutPITeams('user-ended'));

    await handler();

    expect(algoliaSearchClientMock.save).toHaveBeenCalledTimes(2);
    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining({ id: 'user-started' }),
      type: 'user',
    });
    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining({ id: 'user-ended' }),
      type: 'user',
    });
  });

  test('Should also reindex the teams where the user is a PI', async () => {
    const team = getTeamResponse();
    userControllerMock.fetchUserIdsByLabMembershipDates.mockResolvedValueOnce([
      'user-pi',
    ]);
    userControllerMock.fetchByIdForAlgoliaList.mockResolvedValueOnce({
      ...userWithoutPITeams('user-pi'),
      teams: [
        {
          id: team.id,
          displayName: team.displayName,
          role: 'Lead PI (Core Leadership)' as const,
        },
      ],
    });
    teamControllerMock.fetchById.mockResolvedValueOnce(team);

    await handler();

    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining({ id: team.id, labCount: team.labCount }),
      type: 'team',
    });
  });

  test('Should write nothing on a day with no membership dates', async () => {
    userControllerMock.fetchUserIdsByLabMembershipDates.mockResolvedValueOnce(
      [],
    );

    await handler();

    expect(userControllerMock.fetchByIdForAlgoliaList).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.save).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.remove).not.toHaveBeenCalled();
  });

  test('Should skip a user who is not found and carry on with the others', async () => {
    userControllerMock.fetchUserIdsByLabMembershipDates.mockResolvedValueOnce([
      'user-missing',
      'user-found',
    ]);
    userControllerMock.fetchByIdForAlgoliaList
      .mockRejectedValueOnce(new NotFoundError())
      .mockResolvedValueOnce(userWithoutPITeams('user-found'));

    await handler();

    expect(algoliaSearchClientMock.save).toHaveBeenCalledTimes(1);
    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining({ id: 'user-found' }),
      type: 'user',
    });
  });

  test('Should fail the run on any other error so the next run retries', async () => {
    const error = new Error('Contentful is down');
    userControllerMock.fetchUserIdsByLabMembershipDates.mockResolvedValueOnce([
      'user-1',
    ]);
    userControllerMock.fetchByIdForAlgoliaList.mockRejectedValueOnce(error);

    await expect(handler()).rejects.toThrow(error);
  });
});
