import { NotFoundError } from '@asap-hub/errors';
import Boom from '@hapi/boom';
import { indexTeam } from '../../../src/handlers/teams/algolia-index-team-handler';
import { getTeamResponse } from '../../fixtures/teams.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { teamControllerMock } from '../../mocks/team.controller.mock';

jest.mock('../../../src/utils/logger');

describe('indexTeam', () => {
  const algoliaSearchClientMock = getAlgoliaSearchClientMock();

  afterEach(() => jest.clearAllMocks());

  test('Should save the team record with its lab counter', async () => {
    const team = getTeamResponse();
    teamControllerMock.fetchById.mockResolvedValueOnce(team);

    await indexTeam(teamControllerMock, algoliaSearchClientMock, team.id);

    expect(teamControllerMock.fetchById).toHaveBeenCalledWith(team.id);
    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining({
        id: team.id,
        displayName: team.displayName,
        labCount: team.labCount,
        _tags: team.tags.map(({ name }) => name),
      }),
      type: 'team',
    });
  });

  test('Should remove the team record when the team is not found', async () => {
    teamControllerMock.fetchById.mockResolvedValueOnce(
      null as unknown as ReturnType<typeof getTeamResponse>,
    );

    await indexTeam(teamControllerMock, algoliaSearchClientMock, 'team-1');

    expect(algoliaSearchClientMock.save).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.remove).toHaveBeenCalledWith('team-1');
  });

  test.each([
    ['NotFoundError', new NotFoundError()],
    ['a Boom 404', Boom.notFound()],
  ])(
    'Should remove the team record when fetching it throws %s',
    async (_name, error) => {
      teamControllerMock.fetchById.mockRejectedValueOnce(error);

      await indexTeam(teamControllerMock, algoliaSearchClientMock, 'team-1');

      expect(algoliaSearchClientMock.remove).toHaveBeenCalledWith('team-1');
    },
  );

  test('Should rethrow any other error without touching Algolia', async () => {
    const error = new Error('boom');
    teamControllerMock.fetchById.mockRejectedValueOnce(error);

    await expect(
      indexTeam(teamControllerMock, algoliaSearchClientMock, 'team-1'),
    ).rejects.toThrow(error);

    expect(algoliaSearchClientMock.save).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.remove).not.toHaveBeenCalled();
  });
});
