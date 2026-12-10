import {
  getGP2ContentfulGraphqlClientMockServer,
  gp2 as gp2Contentful,
} from '@asap-hub/contentful';
import { InterestGroupContentfulDataProvider } from '../../src/data-providers/interest-group.data-provider';
import {
  getContentfulGraphqlInterestGroup,
  getContentfulGraphqlInterestGroupsResponse,
  getInterestGroupDataObject,
  getListInterestGroupDataObject,
} from '../fixtures/interest-group.fixtures';
import { getContentfulGraphqlClientMock } from '../mocks/contentful-graphql-client.mock';

describe('Interest Group Data Provider', () => {
  const contentfulGraphqlClientMock = getContentfulGraphqlClientMock();
  const interestGroupDataProvider = new InterestGroupContentfulDataProvider(
    contentfulGraphqlClientMock,
  );

  const contentfulGraphqlClientMockServer =
    getGP2ContentfulGraphqlClientMockServer({
      InterestGroups: () => getContentfulGraphqlInterestGroup(),
    });
  const interestGroupDataProviderWithMockServer =
    new InterestGroupContentfulDataProvider(contentfulGraphqlClientMockServer);

  beforeEach(jest.resetAllMocks);

  describe('Fetch', () => {
    test('Should fetch the interest groups from graphql', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      const result = await interestGroupDataProvider.fetch({});

      expect(result).toEqual(getListInterestGroupDataObject());
    });

    test('Should use a page size of 50, skip 0 and sort by most recently published by default', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      await interestGroupDataProvider.fetch({});

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS,
        {
          limit: 50,
          skip: 0,
          order: [gp2Contentful.InterestGroupsOrder.SysPublishedAtDesc],
        },
      );
    });

    test('Should pass the pagination options', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      await interestGroupDataProvider.fetch({ take: 5, skip: 15 });

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS,
        expect.objectContaining({ limit: 5, skip: 15 }),
      );
    });

    test('Should return an empty result when the collection is null', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupsCollection: null,
      });

      const result = await interestGroupDataProvider.fetch({});

      expect(result).toEqual({ total: 0, items: [] });
    });

    test('Should filter out null interest groups', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupsCollection: {
          total: 2,
          items: [getContentfulGraphqlInterestGroup(), null],
        },
      });

      const result = await interestGroupDataProvider.fetch({});

      expect(result).toEqual({
        total: 2,
        items: [getInterestGroupDataObject()],
      });
    });
  });

  describe('Filtered queries against the GraphQL schema', () => {
    test.each([
      ['user', { userId: 'user-1' }],
      ['project', { projectId: 'project-1' }],
      ['leader', { leaderId: 'leader-1' }],
    ])('Should run the query by %s', async (_name, filter) => {
      const result = await interestGroupDataProviderWithMockServer.fetch({
        filter,
      });

      expect(result).toEqual({
        total: expect.any(Number),
        items: expect.any(Array),
      });
    });
  });

  describe('Fetch by project', () => {
    test('Should fetch the interest groups linked to the project', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      const result = await interestGroupDataProvider.fetch({
        take: 8,
        skip: 16,
        filter: { projectId: 'project-1' },
      });

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS_BY_PROJECT,
        { limit: 8, skip: 16, projectId: 'project-1' },
      );
      expect(result).toEqual(getListInterestGroupDataObject());
    });

    test('Should return an empty result when the collection is null', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupsCollection: null,
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { projectId: 'project-1' },
      });

      expect(result).toEqual({ total: 0, items: [] });
    });
  });

  describe('Fetch by leader', () => {
    test('Should fetch the interest groups linked to the leader', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupLeaders: {
          linkedFrom: {
            interestGroupsCollection: {
              total: 1,
              items: [getContentfulGraphqlInterestGroup()],
            },
          },
        },
      });

      const result = await interestGroupDataProvider.fetch({
        take: 8,
        skip: 0,
        filter: { leaderId: 'leader-1' },
      });

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS_BY_LEADER,
        { limit: 8, skip: 0, leaderId: 'leader-1' },
      );
      expect(result).toEqual(getListInterestGroupDataObject());
    });

    test.each([
      ['the leader is not found', { interestGroupLeaders: null }],
      [
        'the leader has no linked entries',
        { interestGroupLeaders: { linkedFrom: null } },
      ],
    ])('Should return an empty result when %s', async (_name, response) => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(response);

      const result = await interestGroupDataProvider.fetch({
        filter: { leaderId: 'leader-1' },
      });

      expect(result).toEqual({ total: 0, items: [] });
    });
  });

  describe('Fetch by user', () => {
    const getLeader = (
      interestGroups: ReturnType<typeof getContentfulGraphqlInterestGroup>[],
    ) => ({
      linkedFrom: {
        interestGroupsCollection: { items: interestGroups },
      },
    });

    test('Should fetch the interest groups the user leads', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupLeadersCollection: {
          total: 1,
          items: [getLeader([getContentfulGraphqlInterestGroup()])],
        },
      });

      const result = await interestGroupDataProvider.fetch({
        take: 8,
        skip: 0,
        filter: { userId: 'user-1' },
      });

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS_BY_USER,
        { limit: 8, skip: 0, userId: 'user-1' },
      );
      expect(result).toEqual(getListInterestGroupDataObject());
    });

    test('Should return the total of leader entries so the caller can page through them', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupLeadersCollection: {
          total: 12,
          items: [getLeader([])],
        },
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(result).toEqual({ total: 12, items: [] });
    });

    test('Should skip null leaders, leaders without linked entries and null interest groups', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupLeadersCollection: {
          total: 4,
          items: [
            getLeader([getContentfulGraphqlInterestGroup()]),
            null,
            { linkedFrom: null },
            { linkedFrom: { interestGroupsCollection: { items: [null] } } },
          ],
        },
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(result).toEqual({
        total: 4,
        items: [getInterestGroupDataObject()],
      });
    });

    test('Should return each interest group once when the user has more than one leader entry in it', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupLeadersCollection: {
          total: 2,
          items: [
            getLeader([getContentfulGraphqlInterestGroup()]),
            getLeader([getContentfulGraphqlInterestGroup()]),
          ],
        },
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(result.items).toEqual([getInterestGroupDataObject()]);
    });

    test('Should return an empty result when the collection is null', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupLeadersCollection: null,
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(result).toEqual({ total: 0, items: [] });
    });
  });

  describe('FetchById', () => {
    test('Should fetch the interest group from graphql', async () => {
      const result =
        await interestGroupDataProviderWithMockServer.fetchById('id');

      expect(result).toEqual(getInterestGroupDataObject());
    });

    test('Should return null when the interest group is not found', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroups: null,
      });

      expect(await interestGroupDataProvider.fetchById('not-found')).toBeNull();
    });

    test('Should return defaults when optional fields are null', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroups: getContentfulGraphqlInterestGroup({
          title: null,
          shortDescription: null,
          active: null,
          description: null,
          calendar: null,
          leadersCollection: null,
          contactEmail: null,
          googleDrive: null,
          projectsCollection: null,
          tagsCollection: null,
          sys: {
            id: 'interest-group-1',
            firstPublishedAt: '2026-01-01T10:00:00.000Z',
            publishedAt: '2026-02-01T10:00:00.000Z',
            publishedVersion: null,
          },
        }),
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result).toEqual({
        ...getInterestGroupDataObject(),
        title: '',
        shortDescription: '',
        active: false,
        description: '',
        calendar: undefined,
        leaders: [],
        contactEmail: '',
        googleDrive: undefined,
        projects: [],
        tags: [],
        systemPublishedVersion: undefined,
      });
    });

    test('Should default calendar name, project title and user names to empty strings', async () => {
      const interestGroup = getContentfulGraphqlInterestGroup();
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroups: {
          ...interestGroup,
          calendar: { sys: { id: 'calendar-1' }, name: null },
          projectsCollection: {
            items: [{ sys: { id: 'project-1' }, title: null }],
          },
          leadersCollection: {
            items: [
              {
                sys: { id: 'leader-1' },
                role: 'Chair',
                inactiveSinceDate: null,
                user: {
                  sys: { id: 'user-1' },
                  firstName: null,
                  nickname: null,
                  lastName: null,
                  avatar: null,
                },
              },
            ],
          },
        },
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.calendar).toEqual({ id: 'calendar-1', name: '' });
      expect(result?.projects).toEqual([{ id: 'project-1', title: '' }]);
      expect(result?.leaders).toEqual([
        {
          userId: 'user-1',
          firstName: '',
          lastName: '',
          displayName: ' ',
          avatarUrl: undefined,
          role: 'Chair',
          inactiveSinceDate: undefined,
        },
      ]);
    });

    test('Should return the leader display name with the nickname and the avatar url', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroups: getContentfulGraphqlInterestGroup(),
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.leaders).toEqual([
        expect.objectContaining({
          userId: 'user-1',
          displayName: 'Tony (Iron Man) Stark',
          avatarUrl: 'https://images.ctfassets.net/tony-stark.png',
        }),
        expect.objectContaining({
          userId: 'user-2',
          displayName: 'Peter Parker',
          avatarUrl: undefined,
        }),
      ]);
    });

    test('Should return inactive leaders with their inactive since date', async () => {
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroups: getContentfulGraphqlInterestGroup(),
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.leaders).toContainEqual(
        expect.objectContaining({
          userId: 'user-2',
          inactiveSinceDate: '2026-03-01T10:00:00.000Z',
        }),
      );
    });

    test('Should skip null leaders, leaders without a user and leaders with an unknown role', async () => {
      const interestGroup = getContentfulGraphqlInterestGroup();
      const [leader] = interestGroup.leadersCollection!.items;
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroups: {
          ...interestGroup,
          leadersCollection: {
            items: [
              leader,
              null,
              { ...leader, sys: { id: 'leader-no-user' }, user: null },
              { ...leader, sys: { id: 'leader-bad-role' }, role: 'Member' },
            ],
          },
          projectsCollection: { items: [null] },
          tagsCollection: { items: [null] },
        },
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.leaders).toEqual([
        expect.objectContaining({ userId: 'user-1' }),
      ]);
      expect(result?.projects).toEqual([]);
      expect(result?.tags).toEqual([]);
    });
  });
});
