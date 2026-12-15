import { NotFoundError } from '@asap-hub/errors';
import {
  DiscoverEvent,
  toUserListItem,
  UserListItemResponse,
} from '@asap-hub/model';
import Boom from '@hapi/boom';
import { indexDiscoverUsersHandler } from '../../../src/handlers/user/algolia-index-discover-users-handler';
import { getDiscoverResponse } from '../../fixtures/discover.fixtures';
import {
  getUserListItemResponse,
  getUserResponse,
} from '../../fixtures/users.fixtures';
import { createEventBridgeEventMock } from '../../helpers/events';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { discoverControllerMock } from '../../mocks/discover.controller.mock';
import { userControllerMock } from '../../mocks/user.controller.mock';

jest.mock('../../../src/utils/logger');

const getDiscoverEvent = (eventType: DiscoverEvent = 'DiscoverPublished') =>
  createEventBridgeEventMock({ resourceId: 'discover-1' }, eventType);

const getUser = (id: string): UserListItemResponse => ({
  ...getUserListItemResponse(),
  id,
});

describe('Index Users on Discover event handler', () => {
  const algoliaSearchClientMock = getAlgoliaSearchClientMock();
  const indexHandler = indexDiscoverUsersHandler(
    discoverControllerMock,
    userControllerMock,
    algoliaSearchClientMock,
  );

  const mockMembers = (
    cnsQuestIds: string[],
    scientificAdvisoryBoardIds: string[] = [],
  ) =>
    discoverControllerMock.fetch.mockResolvedValueOnce({
      ...getDiscoverResponse(),
      cnsQuestMembers: cnsQuestIds.map((id) => ({ ...getUserResponse(), id })),
      scientificAdvisoryBoard: scientificAdvisoryBoardIds.map((id) => ({
        ...getUserResponse(),
        id,
      })),
    });
  const mockCnsQuestMembers = (ids: string[]) => mockMembers(ids);

  const mockAlgoliaMembers = (
    cnsQuestIds: string[],
    scientificAdvisoryBoardIds: string[] = [],
  ) =>
    algoliaSearchClientMock.search.mockResolvedValueOnce({
      hits: [
        ...cnsQuestIds.map((id) => ({
          ...toUserListItem(getUser(id)),
          isCnsQuestMember: true,
        })),
        ...scientificAdvisoryBoardIds.map((id) => ({
          ...toUserListItem(getUser(id)),
          isScientificAdvisoryBoardMember: true,
        })),
      ],
    } as never);

  beforeEach(() => {
    userControllerMock.fetchByIdForAlgoliaList.mockImplementation(async (id) =>
      getUser(id),
    );
  });

  afterEach(() => jest.resetAllMocks());

  test('Should search Algolia for the users indexed as CNS Quest or Scientific Advisory Board members', async () => {
    mockCnsQuestMembers([]);
    mockAlgoliaMembers([]);

    await indexHandler(getDiscoverEvent());

    expect(algoliaSearchClientMock.search).toHaveBeenCalledWith(['user'], '', {
      filters: 'isCnsQuestMember:true OR isScientificAdvisoryBoardMember:true',
      hitsPerPage: 1000,
    });
  });

  test('Should reindex the users added to and removed from the CNS Quest members', async () => {
    mockCnsQuestMembers(['user-kept', 'user-added']);
    mockAlgoliaMembers(['user-kept', 'user-removed']);

    await indexHandler(getDiscoverEvent());

    expect(userControllerMock.fetchByIdForAlgoliaList).toHaveBeenCalledTimes(2);
    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      { data: toUserListItem(getUser('user-added')), type: 'user' },
      { data: toUserListItem(getUser('user-removed')), type: 'user' },
    ]);
  });

  test('Should reindex the users added to and removed from the Scientific Advisory Board', async () => {
    mockMembers([], ['user-kept', 'user-added']);
    mockAlgoliaMembers([], ['user-kept', 'user-removed']);

    await indexHandler(getDiscoverEvent());

    expect(userControllerMock.fetchByIdForAlgoliaList).toHaveBeenCalledTimes(2);
    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      { data: toUserListItem(getUser('user-added')), type: 'user' },
      { data: toUserListItem(getUser('user-removed')), type: 'user' },
    ]);
  });

  test('Should reindex once a user moved from one group to the other', async () => {
    mockMembers(['user-kept'], ['user-moved']);
    mockAlgoliaMembers(['user-kept', 'user-moved'], []);

    await indexHandler(getDiscoverEvent());

    expect(userControllerMock.fetchByIdForAlgoliaList).toHaveBeenCalledTimes(1);
    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      { data: toUserListItem(getUser('user-moved')), type: 'user' },
    ]);
  });

  test('Should reindex every indexed member when the entry is unpublished', async () => {
    mockCnsQuestMembers([]);
    mockAlgoliaMembers(['user-1', 'user-2']);

    await indexHandler(getDiscoverEvent('DiscoverUnpublished'));

    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      { data: toUserListItem(getUser('user-1')), type: 'user' },
      { data: toUserListItem(getUser('user-2')), type: 'user' },
    ]);
  });

  test('Should not fetch or save users when the members did not change', async () => {
    mockCnsQuestMembers(['user-1']);
    mockAlgoliaMembers(['user-1']);

    await indexHandler(getDiscoverEvent());

    expect(userControllerMock.fetchByIdForAlgoliaList).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
  });

  test('Should omit non-onboarded and Hidden users', async () => {
    mockCnsQuestMembers(['user-1', 'user-hidden', 'user-not-onboarded']);
    mockAlgoliaMembers([]);
    userControllerMock.fetchByIdForAlgoliaList.mockImplementation(
      async (id) => ({
        ...getUser(id),
        role: id === 'user-hidden' ? 'Hidden' : 'Grantee',
        onboarded: id !== 'user-not-onboarded',
      }),
    );

    await indexHandler(getDiscoverEvent());

    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      { data: toUserListItem(getUser('user-1')), type: 'user' },
    ]);
  });

  test('Should skip the users that are not found', async () => {
    mockCnsQuestMembers(['user-1', 'user-missing']);
    mockAlgoliaMembers([]);
    userControllerMock.fetchByIdForAlgoliaList.mockImplementation(
      async (id) => {
        if (id === 'user-missing') {
          throw new NotFoundError(undefined, 'not found');
        }
        return getUser(id);
      },
    );

    await indexHandler(getDiscoverEvent());

    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      { data: toUserListItem(getUser('user-1')), type: 'user' },
    ]);
  });

  test('Should throw when fetching a user fails with another error', async () => {
    mockCnsQuestMembers(['user-1']);
    mockAlgoliaMembers([]);
    userControllerMock.fetchByIdForAlgoliaList.mockRejectedValue(
      Boom.badData(),
    );

    await expect(indexHandler(getDiscoverEvent())).rejects.toThrow(
      Boom.badData(),
    );
    expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
  });

  test('Should throw the algolia error when saving the records fails', async () => {
    const algoliaError = new Error('ERROR');
    mockCnsQuestMembers(['user-1']);
    mockAlgoliaMembers([]);
    algoliaSearchClientMock.saveMany.mockRejectedValueOnce(algoliaError);

    await expect(indexHandler(getDiscoverEvent())).rejects.toThrow(
      algoliaError,
    );
  });
});
