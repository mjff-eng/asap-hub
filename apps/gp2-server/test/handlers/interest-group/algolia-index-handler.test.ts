import { gp2 as gp2Model } from '@asap-hub/model';
import Boom from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import { InterestGroupPayload } from '../../../src/handlers/event-bus';
import { indexInterestGroupHandler } from '../../../src/handlers/interest-group/algolia-index-handler';
import {
  getInterestGroupEvent,
  getInterestGroupResponse,
} from '../../fixtures/interest-group.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { loggerMock } from '../../mocks/logger.mock';
import { interestGroupControllerMock } from '../../mocks/interest-group.controller.mock';

const algoliaSearchClientMock = getAlgoliaSearchClientMock();
describe('Interest group index handler', () => {
  const indexHandler = indexInterestGroupHandler(
    interestGroupControllerMock,
    algoliaSearchClientMock,
    loggerMock,
  );
  beforeEach(jest.resetAllMocks);

  test('Should fetch the interest group and create a record in Algolia when interest group is published', async () => {
    const interestGroupResponse = getInterestGroupResponse();
    interestGroupControllerMock.fetchById.mockResolvedValueOnce(
      interestGroupResponse,
    );

    await indexHandler(publishedEvent('42'));

    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining(interestGroupResponse),
      type: 'interest-group',
    });
  });

  test('Should index the full interest group, including the Google Drive link and the contact email', async () => {
    const interestGroupResponse = getInterestGroupResponse();
    interestGroupControllerMock.fetchById.mockResolvedValueOnce(
      interestGroupResponse,
    );

    await indexHandler(publishedEvent('42'));

    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: expect.objectContaining({
        googleDrive: interestGroupResponse.googleDrive,
        contactEmail: interestGroupResponse.contactEmail,
      }),
      type: 'interest-group',
    });
  });

  test('Should populate the _tags field before saving the interest group to Algolia', async () => {
    const interestGroupResponse = getInterestGroupResponse();
    interestGroupResponse.tags = [{ id: '1', name: 'interestGroup tag' }];
    interestGroupControllerMock.fetchById.mockResolvedValueOnce(
      interestGroupResponse,
    );

    await indexHandler(publishedEvent('42'));
    expect(algoliaSearchClientMock.save).toHaveBeenCalledWith({
      data: {
        ...interestGroupResponse,
        _tags: expect.arrayContaining(['interestGroup tag']),
      },
      type: 'interest-group',
    });
  });

  test('Should fetch the interest group and remove the record in Algolia when interest group is unpublished', async () => {
    const event = unpublishedEvent('42');

    interestGroupControllerMock.fetchById.mockRejectedValue(Boom.notFound());

    await indexHandler(event);

    expect(algoliaSearchClientMock.save).not.toHaveBeenCalled();
    expect(algoliaSearchClientMock.remove).toHaveBeenCalledTimes(1);
    expect(algoliaSearchClientMock.remove).toHaveBeenCalledWith(
      event.detail.resourceId,
    );
  });

  test('Should throw an error and do not trigger algolia when the interest group request fails with another error code', async () => {
    interestGroupControllerMock.fetchById.mockRejectedValue(Boom.badData());

    await expect(indexHandler(publishedEvent('42'))).rejects.toThrow(
      Boom.badData(),
    );
    expect(algoliaSearchClientMock.remove).not.toHaveBeenCalled();
  });

  test('Should throw the algolia error when publishing the record fails', async () => {
    const algoliaError = new Error('ERROR');

    interestGroupControllerMock.fetchById.mockResolvedValueOnce(
      getInterestGroupResponse(),
    );
    algoliaSearchClientMock.save.mockRejectedValueOnce(algoliaError);

    await expect(indexHandler(publishedEvent('42'))).rejects.toThrow(
      algoliaError,
    );
  });

  test('Should throw the algolia error when unpublishing the record fails', async () => {
    const algoliaError = new Error('ERROR');

    interestGroupControllerMock.fetchById.mockRejectedValue(Boom.notFound());

    algoliaSearchClientMock.remove.mockRejectedValueOnce(algoliaError);

    await expect(indexHandler(unpublishedEvent('42'))).rejects.toThrow(
      algoliaError,
    );
  });

  describe('Should process the events, handle race conditions and not rely on the order of the events', () => {
    test('receives the events published and unpublished in correct order', async () => {
      const id = '42';
      const publishedEv = publishedEvent(id);
      const unpublishedEv = unpublishedEvent(id);
      const algoliaError = new Error('ERROR');

      interestGroupControllerMock.fetchById.mockRejectedValue(Boom.notFound());
      algoliaSearchClientMock.remove.mockResolvedValueOnce(undefined);
      algoliaSearchClientMock.remove.mockRejectedValue(algoliaError);

      await indexHandler(publishedEv);
      await expect(indexHandler(unpublishedEv)).rejects.toEqual(algoliaError);

      expect(algoliaSearchClientMock.save).not.toHaveBeenCalled();
      expect(algoliaSearchClientMock.remove).toHaveBeenCalledTimes(2);
      expect(algoliaSearchClientMock.remove).toHaveBeenCalledWith(
        unpublishedEv.detail.resourceId,
      );
    });

    test('receives the events published and unpublished in reverse order', async () => {
      const id = '42';
      const publishedEv = publishedEvent(id);
      const unpublishedEv = unpublishedEvent(id);
      const algoliaError = new Error('ERROR');

      interestGroupControllerMock.fetchById.mockRejectedValue(Boom.notFound());
      algoliaSearchClientMock.remove.mockResolvedValueOnce(undefined);
      algoliaSearchClientMock.remove.mockRejectedValue(algoliaError);

      await indexHandler(unpublishedEv);
      await expect(indexHandler(publishedEv)).rejects.toEqual(algoliaError);

      expect(algoliaSearchClientMock.save).not.toHaveBeenCalled();
      expect(algoliaSearchClientMock.remove).toHaveBeenCalledTimes(2);
      expect(algoliaSearchClientMock.remove).toHaveBeenCalledWith(
        unpublishedEv.detail.resourceId,
      );
    });
  });
});

const unpublishedEvent = (id: string) =>
  getInterestGroupEvent(id, 'InterestGroupsUnpublished') as EventBridgeEvent<
    gp2Model.InterestGroupEvent,
    InterestGroupPayload
  >;

const publishedEvent = (id: string) =>
  getInterestGroupEvent(id, 'InterestGroupsPublished') as EventBridgeEvent<
    gp2Model.InterestGroupEvent,
    InterestGroupPayload
  >;
