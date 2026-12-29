import {
  Environment,
  getGP2ContentfulGraphqlClientMockServer,
  gp2 as gp2Contentful,
} from '@asap-hub/contentful';
import { InterestGroupContentfulDataProvider } from '../../src/data-providers/interest-group.data-provider';
import { getEntry, getEntryCollection } from '../fixtures/contentful.fixtures';
import {
  getContentfulGraphqlInterestGroup,
  getContentfulGraphqlInterestGroupProjectsMembersResponse,
  getContentfulGraphqlInterestGroupsResponse,
  getContentfulGraphqlProjectMembersCollection,
  getInterestGroupDataObject,
  getInterestGroupListItemDataObject,
  getListInterestGroupDataObject,
} from '../fixtures/interest-group.fixtures';
import { getContentfulGraphqlClientMock } from '../mocks/contentful-graphql-client.mock';
import { getContentfulEnvironmentMock } from '../mocks/contentful-rest-client.mock';

const getEntriesResponse = (ids: string[], total = ids.length) => ({
  ...getEntryCollection(ids.map((id) => getEntry({}, id))),
  total,
});

describe('Interest Group Data Provider', () => {
  const contentfulGraphqlClientMock = getContentfulGraphqlClientMock();
  const environmentMock = getContentfulEnvironmentMock();
  const contentfulRestClientMock: () => Promise<Environment> = () =>
    Promise.resolve(environmentMock);
  const interestGroupDataProvider = new InterestGroupContentfulDataProvider(
    contentfulGraphqlClientMock,
    contentfulRestClientMock,
  );

  const contentfulGraphqlClientMockServer =
    getGP2ContentfulGraphqlClientMockServer({
      InterestGroups: () => getContentfulGraphqlInterestGroup(),
      ProjectsMembersCollection: () =>
        getContentfulGraphqlProjectMembersCollection(),
    });
  const interestGroupDataProviderWithMockServer =
    new InterestGroupContentfulDataProvider(
      contentfulGraphqlClientMockServer,
      contentfulRestClientMock,
    );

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
        items: [getInterestGroupListItemDataObject()],
      });
    });
  });

  describe('Filtered queries against the GraphQL schema', () => {
    test.each([
      ['user', { userId: 'user-1' }],
      ['project', { projectId: 'project-1' }],
      ['leader', { leaderId: 'leader-1' }],
    ])('Should run the query by %s', async (_name, filter) => {
      environmentMock.getEntries.mockResolvedValue(
        getEntriesResponse(['entry-1']),
      );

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
    test('Should find the interest groups linking to the leader with the Management API and fetch them from graphql', async () => {
      environmentMock.getEntries.mockResolvedValueOnce(
        getEntriesResponse(['interest-group-1']),
      );
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      const result = await interestGroupDataProvider.fetch({
        take: 8,
        skip: 16,
        filter: { leaderId: 'leader-1' },
      });

      expect(environmentMock.getEntries).toHaveBeenCalledWith({
        content_type: 'interestGroups',
        links_to_entry: 'leader-1',
        limit: 8,
        skip: 16,
      });
      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS_BY_IDS,
        { ids: ['interest-group-1'] },
      );
      expect(result).toEqual(getListInterestGroupDataObject());
    });

    test('Should return the Management API total and leave out interest groups that are not published', async () => {
      environmentMock.getEntries.mockResolvedValueOnce(
        getEntriesResponse(['interest-group-1', 'interest-group-2']),
      );
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupsCollection: {
          total: 1,
          items: [getContentfulGraphqlInterestGroup(), null],
        },
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { leaderId: 'leader-1' },
      });

      expect(result).toEqual({
        total: 2,
        items: [getInterestGroupListItemDataObject()],
      });
    });

    test('Should return an empty result without calling graphql when no interest group links to the leader', async () => {
      environmentMock.getEntries.mockResolvedValueOnce(getEntriesResponse([]));

      const result = await interestGroupDataProvider.fetch({
        filter: { leaderId: 'leader-1' },
      });

      expect(contentfulGraphqlClientMock.request).not.toHaveBeenCalled();
      expect(result).toEqual({ total: 0, items: [] });
    });

    test('Should return no items when the graphql collection is null', async () => {
      environmentMock.getEntries.mockResolvedValueOnce(
        getEntriesResponse(['interest-group-1']),
      );
      contentfulGraphqlClientMock.request.mockResolvedValueOnce({
        interestGroupsCollection: null,
      });

      const result = await interestGroupDataProvider.fetch({
        filter: { leaderId: 'leader-1' },
      });

      expect(result).toEqual({ total: 1, items: [] });
    });
  });

  describe('Fetch by user', () => {
    test('Should find the user leader entries and their interest groups with the Management API and fetch them from graphql', async () => {
      environmentMock.getEntries
        .mockResolvedValueOnce(getEntriesResponse(['leader-1']))
        .mockResolvedValueOnce(getEntriesResponse(['interest-group-1']));
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      const result = await interestGroupDataProvider.fetch({
        take: 8,
        skip: 16,
        filter: { userId: 'user-1' },
      });

      expect(environmentMock.getEntries).toHaveBeenNthCalledWith(1, {
        content_type: 'interestGroupLeaders',
        links_to_entry: 'user-1',
        limit: 8,
        skip: 16,
      });
      expect(environmentMock.getEntries).toHaveBeenNthCalledWith(2, {
        content_type: 'interestGroups',
        links_to_entry: 'leader-1',
      });
      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS_BY_IDS,
        { ids: ['interest-group-1'] },
      );
      expect(result).toEqual(getListInterestGroupDataObject());
    });

    test('Should return the total of leader entries so the caller can page through them', async () => {
      environmentMock.getEntries
        .mockResolvedValueOnce(getEntriesResponse(['leader-1'], 12))
        .mockResolvedValueOnce(getEntriesResponse([]));

      const result = await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(contentfulGraphqlClientMock.request).not.toHaveBeenCalled();
      expect(result).toEqual({ total: 12, items: [] });
    });

    test('Should fetch each interest group once when the user has more than one leader entry in it', async () => {
      environmentMock.getEntries
        .mockResolvedValueOnce(getEntriesResponse(['leader-1', 'leader-2']))
        .mockResolvedValueOnce(getEntriesResponse(['interest-group-1']))
        .mockResolvedValueOnce(
          getEntriesResponse(['interest-group-1', 'interest-group-2']),
        );
      contentfulGraphqlClientMock.request.mockResolvedValueOnce(
        getContentfulGraphqlInterestGroupsResponse(),
      );

      await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUPS_BY_IDS,
        { ids: ['interest-group-1', 'interest-group-2'] },
      );
    });

    test('Should return an empty result when the user has no leader entries', async () => {
      environmentMock.getEntries.mockResolvedValueOnce(getEntriesResponse([]));

      const result = await interestGroupDataProvider.fetch({
        filter: { userId: 'user-1' },
      });

      expect(environmentMock.getEntries).toHaveBeenCalledTimes(1);
      expect(contentfulGraphqlClientMock.request).not.toHaveBeenCalled();
      expect(result).toEqual({ total: 0, items: [] });
    });
  });

  describe('FetchById', () => {
    const mockFetchById = (
      interestGroup: gp2Contentful.FetchInterestGroupByIdQuery['interestGroups'],
      projectsMembers: gp2Contentful.FetchInterestGroupProjectsMembersQuery = getContentfulGraphqlInterestGroupProjectsMembersResponse(),
    ) => {
      contentfulGraphqlClientMock.request.mockImplementation(
        async (query: unknown) =>
          query === gp2Contentful.FETCH_INTEREST_GROUP_PROJECTS_MEMBERS
            ? projectsMembers
            : { interestGroups: interestGroup },
      );
    };

    test('Should fetch the interest group from graphql', async () => {
      const result =
        await interestGroupDataProviderWithMockServer.fetchById('id');

      expect(result).toEqual(getInterestGroupDataObject());
    });

    test('Should return null when the interest group is not found', async () => {
      mockFetchById(null);

      expect(await interestGroupDataProvider.fetchById('not-found')).toBeNull();
    });

    test('Should return defaults when optional fields are null', async () => {
      mockFetchById(
        getContentfulGraphqlInterestGroup({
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
      );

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

    test('Should default calendar name and google id, project title and user names to empty strings and the project member count to zero', async () => {
      const interestGroup = getContentfulGraphqlInterestGroup();
      mockFetchById(
        {
          ...interestGroup,
          calendar: {
            sys: { id: 'calendar-1' },
            name: null,
            googleCalendarId: null,
          },
          projectsCollection: {
            items: [
              {
                sys: { id: 'project-1' },
                title: null,
                status: 'Paused',
              },
            ],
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
        { interestGroups: null },
      );

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.calendar).toEqual({
        id: 'calendar-1',
        name: '',
        googleCalendarId: '',
      });
      expect(result?.projects).toEqual([
        { id: 'project-1', title: '', status: 'Paused', membersCount: 0 },
      ]);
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
      mockFetchById(getContentfulGraphqlInterestGroup());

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
      mockFetchById(getContentfulGraphqlInterestGroup());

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
      const [leader = null] = interestGroup.leadersCollection!.items;
      mockFetchById({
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
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.leaders).toEqual([
        expect.objectContaining({ userId: 'user-1' }),
      ]);
      expect(result?.projects).toEqual([]);
      expect(result?.tags).toEqual([]);
    });

    test('Should fetch the project members of the interest group', async () => {
      mockFetchById(getContentfulGraphqlInterestGroup());

      await interestGroupDataProvider.fetchById('interest-group-1');

      expect(contentfulGraphqlClientMock.request).toHaveBeenCalledWith(
        gp2Contentful.FETCH_INTEREST_GROUP_PROJECTS_MEMBERS,
        { id: 'interest-group-1' },
      );
    });

    test('Should count only members whose user is published and onboarded, the same way the project page does', async () => {
      mockFetchById(getContentfulGraphqlInterestGroup(), {
        interestGroups: {
          projectsCollection: {
            items: [
              {
                sys: { id: 'project-1' },
                membersCollection: {
                  items: [
                    { user: { sys: { id: 'user-1' }, onboarded: true } },
                    { user: { sys: { id: 'user-2' }, onboarded: false } },
                    { user: { sys: { id: 'user-3' }, onboarded: null } },
                    { user: null },
                    null,
                  ],
                },
              },
            ],
          },
        },
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.projects).toEqual([
        expect.objectContaining({ id: 'project-1', membersCount: 1 }),
      ]);
    });

    test('Should set the member count to zero for a project missing from the members query', async () => {
      mockFetchById(getContentfulGraphqlInterestGroup(), {
        interestGroups: {
          projectsCollection: {
            items: [
              null,
              { sys: { id: 'project-1' }, membersCollection: null },
            ],
          },
        },
      });

      const result = await interestGroupDataProvider.fetchById('id');

      expect(result?.projects).toEqual([
        expect.objectContaining({ id: 'project-1', membersCount: 0 }),
      ]);
    });
  });
});
