import { NotFoundError } from '@asap-hub/errors';
import { gp2 as gp2Model } from '@asap-hub/model';
import { indexUserProjectHandler } from '../../../src/handlers/user/algolia-index-project-handler';
import {
  createProjectMembersResponse,
  getProjectEvent,
  getProjectResponse,
} from '../../fixtures/project.fixtures';
import { getListUsersResponse } from '../../fixtures/user.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { projectControllerMock } from '../../mocks/project.controller.mock';
import { userControllerMock } from '../../mocks/user.controller.mock';
import { createAlgoliaResponse } from '../../utils/algolia';

jest.mock('../../../src/utils/logger');

const projectId = '42';
const algoliaSearchClientMock = getAlgoliaSearchClientMock();
const projectEvents: gp2Model.ProjectEvent[] = [
  'ProjectsPublished',
  'ProjectsUnpublished',
];

describe('Index Users on Project event handler', () => {
  const indexHandler = indexUserProjectHandler(
    projectControllerMock,
    userControllerMock,
    algoliaSearchClientMock,
  );
  beforeEach(jest.resetAllMocks);

  test.each(projectEvents)(
    'reindexes the members of the project on %s',
    async (eventType) => {
      const project = getProjectResponse({
        members: createProjectMembersResponse(1),
      });
      projectControllerMock.fetchById.mockResolvedValueOnce(project);
      algoliaSearchClientMock.search.mockResolvedValueOnce(
        createAlgoliaResponse<'user'>([]),
      );
      userControllerMock.fetch.mockResolvedValueOnce(getListUsersResponse());

      await indexHandler(getProjectEvent(projectId, eventType));

      expect(projectControllerMock.fetchById).toHaveBeenCalledWith(projectId);
      expect(userControllerMock.fetch).toHaveBeenCalledWith({
        take: 10,
        filter: { userIds: [project.members[0]!.userId] },
      });
    },
  );

  test('does not throw when the project is not found', async () => {
    projectControllerMock.fetchById.mockRejectedValueOnce(
      new NotFoundError(undefined, `project with id ${projectId} not found`),
    );
    algoliaSearchClientMock.search.mockResolvedValueOnce(
      createAlgoliaResponse<'user'>([]),
    );

    await expect(
      indexHandler(getProjectEvent(projectId, 'ProjectsUnpublished')),
    ).resolves.toBeUndefined();
  });
});
