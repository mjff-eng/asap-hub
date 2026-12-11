import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import nock from 'nock';
import { API_BASE_URL } from '../../config';
import { getInterestGroup } from '../api';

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
