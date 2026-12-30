import { AlgoliaSearchClient } from '@asap-hub/algolia';
import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import nock from 'nock';
import { API_BASE_URL } from '../../config';
import { PAGE_SIZE } from '../../hooks';
import { createEventListAlgoliaResponse } from '../../__fixtures__/algolia';
import {
  EventListOptions,
  getEvent,
  getEventMonthCounts,
  getEvents,
} from '../api';

jest.mock('../../config');

describe('getEvent', () => {
  afterEach(() => {
    expect(nock.isDone()).toBe(true);
    nock.cleanAll();
  });

  it('returns a successfully fetched event by id', async () => {
    const eventResponse = gp2Fixtures.createEventResponse();
    const { id } = eventResponse;
    nock(API_BASE_URL, { reqheaders: { authorization: 'Bearer x' } })
      .get(`/events/${id}`)
      .reply(200, eventResponse);
    const result = await getEvent(id, 'Bearer x');
    expect(result).toEqual(eventResponse);
  });
  it('returns undefined if server returns 404', async () => {
    nock(API_BASE_URL, { reqheaders: { authorization: 'Bearer x' } })
      .get(`/events/unknown-id`)
      .reply(404);
    const result = await getEvent('unknown-id', 'Bearer x');
    expect(result).toBeUndefined();
  });

  it('errors for error status', async () => {
    nock(API_BASE_URL, { reqheaders: { authorization: 'Bearer x' } })
      .get(`/events/unknown-id`)
      .reply(500);

    await expect(
      getEvent('unknown-id', 'Bearer x'),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `"Failed to fetch event with id unknown-id. Expected status 2xx or 404. Received status 500."`,
    );
  });
});

describe('getAlgoliaEvents', () => {
  const mockAlgoliaSearchClient = {
    search: jest.fn(),
  } as unknown as jest.Mocked<AlgoliaSearchClient<'gp2'>>;
  beforeEach(() => {
    jest.resetAllMocks();
    mockAlgoliaSearchClient.search = jest
      .fn()
      .mockResolvedValue(createEventListAlgoliaResponse(10));
  });
  const options: EventListOptions = {
    filters: new Set<string>(),
    after: undefined,
    before: new Date('1-1-2020').toDateString(),
    pageSize: PAGE_SIZE,
    currentPage: 0,
    searchQuery: '',
  };

  it('makes a search request with query, default page and page size', async () => {
    await getEvents(mockAlgoliaSearchClient, {
      ...options,
      searchQuery: 'test',
      currentPage: null,
      pageSize: null,
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['event'],
      'test',
      expect.objectContaining({ hitsPerPage: 10, page: 0 }),
      true,
    );
  });

  it('passes page number and page size to request', async () => {
    await getEvents(mockAlgoliaSearchClient, {
      ...options,
      currentPage: 1,
      pageSize: 20,
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['event'],
      '',
      expect.objectContaining({ hitsPerPage: 20, page: 1 }),
      true,
    );
  });

  it('builds a single status filter query', async () => {
    await getEvents(mockAlgoliaSearchClient, {
      ...options,
      eventType: ['GP2 Hub'],
      currentPage: 1,
      pageSize: 20,
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['event'],
      '',
      expect.objectContaining({
        filters: 'endDateTimestamp < 1577836800 AND eventTypes:"GP2 Hub"',
      }),
      true,
    );
  });

  it('builds a multiple status filter query', async () => {
    await getEvents(mockAlgoliaSearchClient, {
      ...options,
      eventType: ['GP2 Hub', 'Projects'],
      currentPage: 1,
      pageSize: 20,
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['event'],
      '',
      expect.objectContaining({
        filters:
          'endDateTimestamp < 1577836800 AND eventTypes:"GP2 Hub" OR eventTypes:"Projects"',
      }),
      true,
    );
  });

  it('builds an interest group filter query', async () => {
    await getEvents(mockAlgoliaSearchClient, {
      ...options,
      constraint: { interestGroupId: 'interest-group-id' },
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['event'],
      '',
      expect.objectContaining({
        filters:
          '(endDateTimestamp < 1577836800) AND (interestGroup.id: "interest-group-id")',
      }),
      true,
    );
  });

  it('builds a month filter query with the event types', async () => {
    await getEvents(mockAlgoliaSearchClient, {
      ...options,
      eventType: ['GP2 Hub'],
      filters: new Set(['2019-12', '2019-11']),
    });

    expect(mockAlgoliaSearchClient.search).toHaveBeenLastCalledWith(
      ['event'],
      '',
      expect.objectContaining({
        filters:
          'endDateTimestamp < 1577836800 AND eventTypes:"GP2 Hub" AND (startMonth:"2019-12" OR startMonth:"2019-11")',
      }),
      true,
    );
  });

  it('throws an error of type error', async () => {
    mockAlgoliaSearchClient.search.mockRejectedValue({
      message: 'Some Error',
    });
    await expect(
      getEvents(mockAlgoliaSearchClient, options),
    ).rejects.toMatchInlineSnapshot(`[Error: Could not search: Some Error]`);
  });
});

describe('getEventMonthCounts', () => {
  const mockAlgoliaSearchClient = {
    search: jest.fn(),
  } as unknown as jest.Mocked<AlgoliaSearchClient<'gp2'>>;
  const options: EventListOptions = {
    filters: new Set(['2019-12']),
    before: new Date('1-1-2020').toDateString(),
    pageSize: PAGE_SIZE,
    currentPage: 0,
    searchQuery: 'parkinson',
    eventType: ['Projects'],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    mockAlgoliaSearchClient.search = jest
      .fn()
      .mockResolvedValue(createEventListAlgoliaResponse(0));
  });

  it('requests only the counts per start month, ignoring the selected months', async () => {
    await getEventMonthCounts(mockAlgoliaSearchClient, options);

    expect(mockAlgoliaSearchClient.search).toHaveBeenCalledWith(
      ['event'],
      'parkinson',
      {
        filters: 'endDateTimestamp < 1577836800 AND eventTypes:"Projects"',
        hitsPerPage: 0,
        facets: ['startMonth'],
        maxValuesPerFacet: 1000,
      },
    );
  });

  it('returns the counts per start month', async () => {
    mockAlgoliaSearchClient.search = jest.fn().mockResolvedValue(
      createEventListAlgoliaResponse(0, {
        facets: { startMonth: { '2019-12': 3, '2019-11': 1 } },
      }),
    );

    const counts = await getEventMonthCounts(mockAlgoliaSearchClient, options);
    expect(counts).toEqual({ '2019-12': 3, '2019-11': 1 });
  });

  it('returns no counts when Algolia returns no facets', async () => {
    const counts = await getEventMonthCounts(mockAlgoliaSearchClient, options);
    expect(counts).toEqual({});
  });
});
