import { gp2 as gp2Model } from '@asap-hub/model';
import Boom from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { InterestGroupLeaderPayload } from '../../../src/handlers/event-bus';
import { indexInterestGroupLeaderHandler } from '../../../src/handlers/interest-group/algolia-index-leader-handler';
import {
  getInterestGroupLeaderEvent,
  getInterestGroupResponse,
  getListInterestGroupResponse,
} from '../../fixtures/interest-group.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { interestGroupControllerMock } from '../../mocks/interest-group.controller.mock';

const algoliaSearchClientMock = getAlgoliaSearchClientMock();
const possibleEvents: [
  string,
  EventBridgeEvent<
    gp2Model.InterestGroupLeaderEvent,
    InterestGroupLeaderPayload
  >,
][] = [
  [
    'published',
    getInterestGroupLeaderEvent('leader-id', 'InterestGroupLeadersPublished'),
  ],
  [
    'unpublished',
    getInterestGroupLeaderEvent('leader-id', 'InterestGroupLeadersUnpublished'),
  ],
];

const toAlgoliaPayload = (interestGroup: gp2Model.InterestGroupResponse) => ({
  data: {
    ...interestGroup,
    _tags: interestGroup.tags.map(({ name }) => name),
  },
  type: 'interest-group',
});

jest.mock('../../../src/utils/logger');
describe('Index Interest Groups on Interest Group Leader event handler', () => {
  const indexHandler = indexInterestGroupLeaderHandler(
    interestGroupControllerMock,
    algoliaSearchClientMock,
  );
  beforeEach(jest.resetAllMocks);

  test.each(possibleEvents)(
    'Should reindex the interest groups when the interest group leader event %s occurs',
    async (_name, event) => {
      const listInterestGroupResponse = getListInterestGroupResponse();
      interestGroupControllerMock.fetch.mockResolvedValueOnce(
        listInterestGroupResponse,
      );

      await indexHandler(event);

      expect(interestGroupControllerMock.fetch).toHaveBeenCalledWith({
        filter: { leaderId: 'leader-id' },
        skip: 0,
        take: 8,
      });
      expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith(
        listInterestGroupResponse.items.map(toAlgoliaPayload),
      );
    },
  );

  test('Should keep the _tags field when reindexing', async () => {
    const interestGroup = {
      ...getInterestGroupResponse(),
      tags: [{ id: 'tag-1', name: 'Genetics' }],
    };
    interestGroupControllerMock.fetch.mockResolvedValueOnce({
      total: 1,
      items: [interestGroup],
    });

    await indexHandler(
      getInterestGroupLeaderEvent('leader-id', 'InterestGroupLeadersPublished'),
    );

    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([
      expect.objectContaining({
        data: expect.objectContaining({ _tags: ['Genetics'] }),
      }),
    ]);
  });

  test('Should page through all the interest groups', async () => {
    interestGroupControllerMock.fetch
      .mockResolvedValueOnce({
        total: 10,
        items: [{ ...getInterestGroupResponse(), id: 'interest-group-1' }],
      })
      .mockResolvedValueOnce({
        total: 10,
        items: [{ ...getInterestGroupResponse(), id: 'interest-group-2' }],
      });

    await indexHandler(
      getInterestGroupLeaderEvent('leader-id', 'InterestGroupLeadersPublished'),
    );

    expect(interestGroupControllerMock.fetch).toHaveBeenCalledTimes(2);
    expect(interestGroupControllerMock.fetch).toHaveBeenNthCalledWith(2, {
      filter: { leaderId: 'leader-id' },
      skip: 8,
      take: 8,
    });
    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledTimes(2);
  });

  test('Should not fetch again when no interest group is found', async () => {
    interestGroupControllerMock.fetch.mockResolvedValueOnce({
      total: 0,
      items: [],
    });

    await indexHandler(
      getInterestGroupLeaderEvent('leader-id', 'InterestGroupLeadersPublished'),
    );

    expect(interestGroupControllerMock.fetch).toHaveBeenCalledTimes(1);
    expect(algoliaSearchClientMock.saveMany).toHaveBeenCalledWith([]);
  });

  test('Should throw the controller error and not trigger algolia', async () => {
    interestGroupControllerMock.fetch.mockRejectedValue(Boom.badData());

    await expect(
      indexHandler(
        getInterestGroupLeaderEvent(
          'leader-id',
          'InterestGroupLeadersPublished',
        ),
      ),
    ).rejects.toThrow(Boom.badData());
    expect(algoliaSearchClientMock.saveMany).not.toHaveBeenCalled();
  });

  test('Should throw the algolia error when saving the records fails', async () => {
    const algoliaError = new Error('ERROR');
    interestGroupControllerMock.fetch.mockResolvedValueOnce(
      getListInterestGroupResponse(),
    );
    algoliaSearchClientMock.saveMany.mockRejectedValueOnce(algoliaError);

    await expect(
      indexHandler(
        getInterestGroupLeaderEvent(
          'leader-id',
          'InterestGroupLeadersPublished',
        ),
      ),
    ).rejects.toThrow(algoliaError);
  });
});
