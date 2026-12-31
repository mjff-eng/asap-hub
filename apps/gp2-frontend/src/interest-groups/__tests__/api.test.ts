import { AlgoliaSearchClient } from '@asap-hub/algolia';
import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { GetListOptions } from '@asap-hub/frontend-utils';
import nock from 'nock';
import { API_BASE_URL } from '../../config';
import { PAGE_SIZE } from '../../hooks';
import { createInterestGroupListAlgoliaResponse } from '../../__fixtures__/algolia';
import { getInterestGroup, getInterestGroups } from '../api';

jest.mock('../../config');

describe('getInterestGroup', () => {
  afterEach(() => {
    expect(nock.isDone()).toBe(true);
    nock.cleanAll();
  });

  it('returns a successfully fetched interest group by id', async () => {
    const interestGroupResponse = gp2Fixtures.createInterestGroupResponse();
    const { id } = interestGroupResponse;
    nock(API_BASE_URL, { reqheaders: { authorization: 'Bearer x' } })
      .get(`/interest-group/${id}`)
      .reply(200, interestGroupResponse);

    const result = await getInterestGroup(id, 'Bearer x');

    expect(result).toEqual(interestGroupResponse);
  });

  it('returns undefined if server returns 404', async () => {
    nock(API_BASE_URL, { reqheaders: { authorization: 'Bearer x' } })
      .get('/interest-group/unknown-id')
      .reply(404);

    const result = await getInterestGroup('unknown-id', 'Bearer x');

    expect(result).toBeUndefined();
  });

  it('errors for error status', async () => {
    nock(API_BASE_URL, { reqheaders: { authorization: 'Bearer x' } })
      .get('/interest-group/unknown-id')
      .reply(500);

    await expect(
      getInterestGroup('unknown-id', 'Bearer x'),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `"Failed to fetch interest group with id unknown-id. Expected status 2xx or 404. Received status 500."`,
    );
  });
});

describe('getInterestGroups', () => {
  const mockAlgoliaSearchClient = {
    search: jest.fn(),
  } as unknown as jest.Mocked<AlgoliaSearchClient<'gp2'>>;
  const options: GetListOptions = {
    filters: new Set<string>(),
    pageSize: PAGE_SIZE,
    currentPage: 0,
    searchQuery: '',
  };

  beforeEach(() => {
    jest.resetAllMocks();
    mockAlgoliaSearchClient.search = jest
      .fn()
      .mockResolvedValue(createInterestGroupListAlgoliaResponse(10));
  });

  it('searches interest groups with the default page and page size', async () => {
    await getInterestGroups(mockAlgoliaSearchClient, {
      ...options,
      currentPage: null,
      pageSize: null,
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['interest-group'],
      '',
      { hitsPerPage: 10, page: 0 },
    );
  });

  it('passes the page number and page size to the request', async () => {
    await getInterestGroups(mockAlgoliaSearchClient, {
      ...options,
      currentPage: 1,
      pageSize: 20,
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['interest-group'],
      '',
      { hitsPerPage: 20, page: 1 },
    );
  });

  it('passes the search query to the request', async () => {
    await getInterestGroups(mockAlgoliaSearchClient, {
      ...options,
      searchQuery: 'polygenic',
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['interest-group'],
      'polygenic',
      expect.anything(),
    );
  });

  it.each`
    filters                   | expected
    ${[]}                     | ${undefined}
    ${['Active']}             | ${'(active:true)'}
    ${['Inactive']}           | ${'(active:false)'}
    ${['Active', 'Inactive']} | ${'(active:true OR active:false)'}
    ${['Unknown']}            | ${undefined}
  `(
    'filters by $expected when the selected statuses are $filters',
    async ({ filters, expected }) => {
      await getInterestGroups(mockAlgoliaSearchClient, {
        ...options,
        filters: new Set<string>(filters),
      });

      expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
        ['interest-group'],
        '',
        expect.objectContaining({ filters: expected }),
      );
    },
  );

  it('returns the search response', async () => {
    const response = createInterestGroupListAlgoliaResponse(2);
    mockAlgoliaSearchClient.search.mockResolvedValueOnce(response);

    await expect(
      getInterestGroups(mockAlgoliaSearchClient, options),
    ).resolves.toEqual(response);
  });

  it('throws an error when the search fails', async () => {
    mockAlgoliaSearchClient.search.mockRejectedValueOnce(
      new Error('Algolia is down'),
    );

    await expect(
      getInterestGroups(mockAlgoliaSearchClient, options),
    ).rejects.toThrow('Could not search: Algolia is down');
  });
});
