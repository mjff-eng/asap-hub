import { NotFoundError } from '@asap-hub/errors';
import { gp2 as gp2Model } from '@asap-hub/model';
import Boom from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { ProjectPayload } from '../../../src/handlers/event-bus';
import { indexUserProjectHandler } from '../../../src/handlers/user/algolia-index-project-handler';
import {
  createProjectMembersResponse,
  getProjectEvent,
  getProjectResponse,
} from '../../fixtures/project.fixtures';
import {
  getListUsersResponse,
  getUserResponse,
} from '../../fixtures/user.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { projectControllerMock } from '../../mocks/project.controller.mock';
import { userControllerMock } from '../../mocks/user.controller.mock';
import {
  createAlgoliaResponse,
  createUserAlgoliaRecord,
  toPayload,
} from '../../utils/algolia';

const mapPayload = toPayload('user');

const algoliaSearchClientMock = getAlgoliaSearchClientMock();
const projectId = '42';
const possibleEvents: [
  string,
  EventBridgeEvent<gp2Model.ProjectEvent, ProjectPayload>,
][] = [
  ['published', getProjectEvent(projectId, 'ProjectsPublished')],
  ['unpublished', getProjectEvent(projectId, 'ProjectsUnpublished')],
];

jest.mock('../../../src/utils/logger');
describe('Index Users on Project event handler', () => {
  const indexHandler = indexUserProjectHandler(
    projectControllerMock,
    userControllerMock,
    algoliaSearchClientMock,
  );
  beforeEach(jest.resetAllMocks);

  test('Should throw an error and do not trigger algolia when the project request fails with another error code', async () => {
    projectControllerMock.fetchById.mockRejectedValue(Boom.badData());

    await expect(
      indexHandler(getProjectEvent(projectId, 'ProjectsPublished')),
    ).rejects.toThrow(Boom.badData());
    expect(userControllerMock.fetch).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.search).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
  });

  describe.each([
    ['NotFoundError', new NotFoundError(undefined, 'not found')],
    ['Boom 404', Boom.notFound()],
  ])('when the project request fails with %s', (_errorName, error) => {
    test.each(possibleEvents)(
      'Should reindex the users previously linked to the project for event %s',
      async (_name, event) => {
        const previousUserId = '32';
        const previousUserResponse = getUserResponse({ id: previousUserId });
        const listUserResponse = getListUsersResponse();
        const algoliaRecord = createUserAlgoliaRecord(previousUserResponse);
        const algoliaResponse = createAlgoliaResponse<'user'>([algoliaRecord]);
        projectControllerMock.fetchById.mockRejectedValueOnce(error);
        algoliaSearchClientMock.search.mockResolvedValueOnce(algoliaResponse);
        userControllerMock.fetch.mockResolvedValueOnce(listUserResponse);

        await indexHandler(event);

        expect(algoliaSearchClientMock.search).toHaveBeenCalledWith(
          ['user'],
          projectId,
          { page: 0, hitsPerPage: 10 },
        );
        expect(userControllerMock.fetch).toHaveBeenCalledWith({
          filter: { userIds: [previousUserId] },
          take: 10,
        });
        expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith(
          listUserResponse.items.map(mapPayload),
        );
      },
    );

    test('Should not fetch or save users when no users were linked to the project', async () => {
      projectControllerMock.fetchById.mockRejectedValueOnce(error);
      algoliaSearchClientMock.search.mockResolvedValueOnce(
        createAlgoliaResponse<'user'>([]),
      );

      await indexHandler(getProjectEvent(projectId, 'ProjectsUnpublished'));

      expect(userControllerMock.fetch).not.toHaveBeenCalled();
      expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
    });
  });

  test('Should throw the algolia error when saving the record fails', async () => {
    const algoliaError = new Error('ERROR');

    const projectResponse = getProjectResponse();
    const userListResponse = getListUsersResponse();
    const previousUserResponse = getUserResponse();
    const algoliaRecord = createUserAlgoliaRecord(previousUserResponse);
    const algoliaResponse = createAlgoliaResponse<'user'>([algoliaRecord]);
    projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
    algoliaSearchClientMock.search.mockResolvedValueOnce(algoliaResponse);
    userControllerMock.fetch.mockResolvedValueOnce(userListResponse);
    algoliaSearchClientMock.saveMany.mockRejectedValueOnce(algoliaError);

    await expect(
      indexHandler(getProjectEvent(projectId, 'ProjectsPublished')),
    ).rejects.toThrow(algoliaError);
  });
  test('Should throw the algolia error when searching the record fails', async () => {
    const algoliaError = new Error('ERROR');

    const projectResponse = getProjectResponse();
    const listUserResponse = getListUsersResponse();
    projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
    algoliaSearchClientMock.search.mockRejectedValueOnce(algoliaError);
    userControllerMock.fetch.mockResolvedValueOnce(listUserResponse);
    algoliaSearchClientMock.saveMany.mockRejectedValueOnce(algoliaError);

    await expect(
      indexHandler(getProjectEvent(projectId, 'ProjectsPublished')),
    ).rejects.toThrow(algoliaError);
    expect(userControllerMock.fetch).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
  });
  test('Should throw the an error when fetching the user record fails', async () => {
    const projectResponse = getProjectResponse();
    const previousUserResponse = getUserResponse();
    const algoliaRecord = createUserAlgoliaRecord(previousUserResponse);
    const algoliaResponse = createAlgoliaResponse<'user'>([algoliaRecord]);
    projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
    algoliaSearchClientMock.search.mockResolvedValueOnce(algoliaResponse);
    userControllerMock.fetch.mockRejectedValue(Boom.badData());

    await expect(
      indexHandler(getProjectEvent(projectId, 'ProjectsPublished')),
    ).rejects.toThrow(Boom.badData());
    expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
  });

  test.each(possibleEvents)(
    'Should index user when project event %s occurs',
    async (_name, event) => {
      const userId = '32';
      const memberId = '11';
      const projectResponse = getProjectResponse({
        members: [
          {
            userId: memberId,
            firstName: 'Tony',
            lastName: 'Stark',
            displayName: 'Tony Stark',
            role: 'Project manager',
          },
        ],
      });
      const previousUserResponse = getUserResponse({ id: userId });
      const listUserResponse = getListUsersResponse();
      const algoliaRecord = createUserAlgoliaRecord(previousUserResponse);
      const algoliaResponse = createAlgoliaResponse<'user'>([algoliaRecord]);
      projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
      algoliaSearchClientMock.search.mockResolvedValueOnce(algoliaResponse);
      userControllerMock.fetch.mockResolvedValueOnce(listUserResponse);
      await indexHandler(event);

      expect(projectControllerMock.fetchById).toHaveBeenCalledWith(projectId);
      expect(algoliaSearchClientMock.search).toHaveBeenCalledWith(
        ['user'],
        projectId,
        { page: 0, hitsPerPage: 10 },
      );
      expect(userControllerMock.fetch).toBeCalledTimes(1);
      expect(userControllerMock.fetch).toBeCalledWith({
        filter: {
          userIds: [memberId, userId],
        },
        take: 10,
      });
      expect(algoliaSearchClientMock.saveMany).toBeCalledTimes(1);
      expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith(
        listUserResponse.items.map(mapPayload),
      );
    },
  );
  test.each(possibleEvents)(
    'Should page though possible previous users for event %s',
    async (_name, event) => {
      const firstPageUserId = '32';
      const secondPageUserId = '33';
      const memberId = '11';
      const projectResponse = getProjectResponse({
        members: [
          {
            userId: memberId,
            firstName: 'Tony',
            lastName: 'Stark',
            displayName: 'Tony Stark',
            role: 'Project manager',
          },
        ],
      });
      const listUserResponse = getListUsersResponse();
      const firstAlgoliaResponse = createAlgoliaResponse<'user'>(
        [createUserAlgoliaRecord(getUserResponse({ id: firstPageUserId }))],
        { nbPages: 2 },
      );
      const secondAlgoliaResponse = createAlgoliaResponse<'user'>(
        [createUserAlgoliaRecord(getUserResponse({ id: secondPageUserId }))],
        { nbPages: 2, page: 1 },
      );
      projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
      algoliaSearchClientMock.search
        .mockResolvedValueOnce(firstAlgoliaResponse)
        .mockResolvedValueOnce(secondAlgoliaResponse);
      userControllerMock.fetch.mockResolvedValueOnce(listUserResponse);
      await indexHandler(event);

      expect(projectControllerMock.fetchById).toHaveBeenCalledWith(projectId);
      expect(algoliaSearchClientMock.search).toBeCalledTimes(2);
      expect(algoliaSearchClientMock.search).toHaveBeenNthCalledWith(
        1,
        ['user'],
        projectId,
        { page: 0, hitsPerPage: 10 },
      );
      expect(algoliaSearchClientMock.search).toHaveBeenNthCalledWith(
        2,
        ['user'],
        projectId,
        { page: 1, hitsPerPage: 10 },
      );
      expect(userControllerMock.fetch).toHaveBeenCalledWith({
        filter: {
          userIds: [memberId, firstPageUserId, secondPageUserId],
        },
        take: 10,
      });
    },
  );
  test.each(possibleEvents)(
    'removes duplicate users for event %s',
    async (_name, event) => {
      const userId = '32';
      const projectResponse = getProjectResponse({
        members: [
          {
            userId,
            firstName: 'Tony',
            lastName: 'Stark',
            displayName: 'Tony Stark',
            role: 'Project manager',
          },
        ],
      });
      const previousUserResponse = getUserResponse({ id: userId });
      const listUserResponse = getListUsersResponse();
      const algoliaRecord = createUserAlgoliaRecord(previousUserResponse);
      const algoliaResponse = createAlgoliaResponse<'user'>([algoliaRecord]);
      projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
      algoliaSearchClientMock.search.mockResolvedValueOnce(algoliaResponse);
      userControllerMock.fetch.mockResolvedValueOnce(listUserResponse);
      await indexHandler(event);

      expect(userControllerMock.fetch).toBeCalledWith({
        filter: {
          userIds: [userId],
        },
        take: 10,
      });
    },
  );
  test.each(possibleEvents)(
    'more than 10 users for event %s',
    async (_name, event) => {
      const members = createProjectMembersResponse(10);
      const projectResponse = getProjectResponse({
        members,
      });
      const previousUserResponse = getUserResponse({ id: '11' });
      const listUserResponse = getListUsersResponse();
      const algoliaRecord = createUserAlgoliaRecord(previousUserResponse);
      const algoliaResponse = createAlgoliaResponse<'user'>([algoliaRecord]);
      projectControllerMock.fetchById.mockResolvedValueOnce(projectResponse);
      algoliaSearchClientMock.search.mockResolvedValueOnce(algoliaResponse);
      userControllerMock.fetch
        .mockResolvedValueOnce(listUserResponse)
        .mockResolvedValueOnce(listUserResponse);
      await indexHandler(event);

      expect(userControllerMock.fetch).toBeCalledTimes(2);
      expect(algoliaSearchClientMock.saveMany).toBeCalledTimes(2);
    },
  );
});
