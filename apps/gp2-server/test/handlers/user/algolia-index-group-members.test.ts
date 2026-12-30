import { NotFoundError } from '@asap-hub/errors';
import Boom from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { indexGroupMembersHandler } from '../../../src/handlers/user/algolia-index-group-members';
import {
  getListUsersResponse,
  getUserResponse,
} from '../../fixtures/user.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { userControllerMock } from '../../mocks/user.controller.mock';
import {
  createAlgoliaResponse,
  createUserAlgoliaRecord,
  toPayload,
} from '../../utils/algolia';

jest.mock('../../../src/utils/logger');

const groupId = '42';
const algoliaClientMock = getAlgoliaSearchClientMock();
const fetchGroup = jest.fn();
const indexHandler = indexGroupMembersHandler(
  'Group',
  fetchGroup,
  userControllerMock,
  algoliaClientMock,
);
const event = {
  'detail-type': 'GroupsUnpublished',
  detail: { resourceId: groupId },
} as EventBridgeEvent<string, { resourceId: string }>;

const groupWithMembers = (userIds: string[]) => ({
  members: userIds.map((userId) => ({ userId })),
});

const indexedUsersPage = (userIds: string[], { page = 0, nbPages = 1 } = {}) =>
  createAlgoliaResponse<'user'>(
    userIds.map((id) => createUserAlgoliaRecord(getUserResponse({ id }))),
    { page, nbPages },
  );

const expectFetchedUserIds = (batches: string[][]) => {
  expect(userControllerMock.fetch).toHaveBeenCalledTimes(batches.length);
  batches.forEach((userIds, index) =>
    expect(userControllerMock.fetch).toHaveBeenNthCalledWith(index + 1, {
      take: 10,
      filter: { userIds },
    }),
  );
};

describe('indexGroupMembersHandler', () => {
  beforeEach(jest.resetAllMocks);

  test('reindexes the current members and the users indexed with the group, without duplicates', async () => {
    const listUserResponse = getListUsersResponse();
    fetchGroup.mockResolvedValueOnce(groupWithMembers(['11', '32']));
    algoliaClientMock.search.mockResolvedValueOnce(
      indexedUsersPage(['32', '33']),
    );
    userControllerMock.fetch.mockResolvedValueOnce(listUserResponse);

    await indexHandler(event);

    expect(fetchGroup).toHaveBeenCalledWith(groupId);
    expect(algoliaClientMock.search).toHaveBeenCalledWith(['user'], groupId, {
      page: 0,
      hitsPerPage: 10,
    });
    expectFetchedUserIds([['11', '32', '33']]);
    expect(algoliaClientMock.saveMany).toHaveBeenCalledWith(
      listUserResponse.items.map(toPayload('user')),
    );
  });

  test('reindexes the users from every page of the search', async () => {
    fetchGroup.mockResolvedValueOnce(groupWithMembers([]));
    algoliaClientMock.search
      .mockResolvedValueOnce(indexedUsersPage(['1'], { nbPages: 3 }))
      .mockResolvedValueOnce(indexedUsersPage(['2'], { page: 1, nbPages: 3 }))
      .mockResolvedValueOnce(indexedUsersPage(['3'], { page: 2, nbPages: 3 }));
    userControllerMock.fetch.mockResolvedValueOnce(getListUsersResponse());

    await indexHandler(event);

    [0, 1, 2].forEach((page) =>
      expect(algoliaClientMock.search).toHaveBeenNthCalledWith(
        page + 1,
        ['user'],
        groupId,
        { page, hitsPerPage: 10 },
      ),
    );
    expectFetchedUserIds([['1', '2', '3']]);
  });

  test('reindexes the users in batches of 10', async () => {
    const memberIds = Array.from({ length: 12 }, (_, id) => String(id));
    fetchGroup.mockResolvedValueOnce(groupWithMembers(memberIds));
    algoliaClientMock.search.mockResolvedValueOnce(indexedUsersPage([]));
    userControllerMock.fetch.mockResolvedValue(getListUsersResponse());

    await indexHandler(event);

    expectFetchedUserIds([memberIds.slice(0, 10), memberIds.slice(10)]);
    expect(algoliaClientMock.saveMany).toHaveBeenCalledTimes(2);
  });

  describe.each([
    ['NotFoundError', new NotFoundError(undefined, 'not found')],
    ['Boom 404', Boom.notFound()],
  ])('when the group request fails with %s', (_errorName, error) => {
    test('reindexes only the users indexed with the group', async () => {
      fetchGroup.mockRejectedValueOnce(error);
      algoliaClientMock.search.mockResolvedValueOnce(indexedUsersPage(['32']));
      userControllerMock.fetch.mockResolvedValueOnce(getListUsersResponse());

      await indexHandler(event);

      expectFetchedUserIds([['32']]);
      expect(algoliaClientMock.saveMany).toHaveBeenCalledTimes(1);
    });

    test('does not save anything when no users are indexed with the group', async () => {
      fetchGroup.mockRejectedValueOnce(error);
      algoliaClientMock.search.mockResolvedValueOnce(indexedUsersPage([]));

      await indexHandler(event);

      expect(userControllerMock.fetch).not.toHaveBeenCalled();
      expect(algoliaClientMock.saveMany).not.toHaveBeenCalled();
    });
  });

  test('throws any other error from the group request without searching', async () => {
    fetchGroup.mockRejectedValueOnce(Boom.badData());

    await expect(indexHandler(event)).rejects.toThrow(Boom.badData());
    expect(algoliaClientMock.search).not.toHaveBeenCalled();
    expect(userControllerMock.fetch).not.toHaveBeenCalled();
  });

  test('throws when the search fails', async () => {
    const algoliaError = new Error('search failed');
    fetchGroup.mockResolvedValueOnce(groupWithMembers(['11']));
    algoliaClientMock.search.mockRejectedValueOnce(algoliaError);

    await expect(indexHandler(event)).rejects.toThrow(algoliaError);
    expect(userControllerMock.fetch).not.toHaveBeenCalled();
  });

  test('throws when fetching the users fails', async () => {
    fetchGroup.mockResolvedValueOnce(groupWithMembers(['11']));
    algoliaClientMock.search.mockResolvedValueOnce(indexedUsersPage([]));
    userControllerMock.fetch.mockRejectedValueOnce(Boom.badData());

    await expect(indexHandler(event)).rejects.toThrow(Boom.badData());
    expect(algoliaClientMock.saveMany).not.toHaveBeenCalled();
  });

  test('throws when saving the users fails', async () => {
    const algoliaError = new Error('save failed');
    fetchGroup.mockResolvedValueOnce(groupWithMembers(['11']));
    algoliaClientMock.search.mockResolvedValueOnce(indexedUsersPage([]));
    userControllerMock.fetch.mockResolvedValueOnce(getListUsersResponse());
    algoliaClientMock.saveMany.mockRejectedValueOnce(algoliaError);

    await expect(indexHandler(event)).rejects.toThrow(algoliaError);
  });
});
