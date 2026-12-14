import { NotFoundError } from '@asap-hub/errors';
import InterestGroupController from '../../src/controllers/interest-group.controller';
import {
  getInterestGroupDataObject,
  getInterestGroupResponse,
  getListInterestGroupDataObject,
  getListInterestGroupResponse,
} from '../fixtures/interest-group.fixtures';
import { interestGroupDataProviderMock } from '../mocks/interest-group.data-provider.mock';

describe('Interest Group controller', () => {
  const interestGroupController = new InterestGroupController(
    interestGroupDataProviderMock,
  );

  afterEach(jest.resetAllMocks);

  describe('Fetch', () => {
    test('Should return the interest groups', async () => {
      interestGroupDataProviderMock.fetch.mockResolvedValueOnce(
        getListInterestGroupDataObject(),
      );

      const result = await interestGroupController.fetch({});

      expect(result).toEqual(getListInterestGroupResponse());
    });

    test('Should pass the pagination options to the data provider', async () => {
      interestGroupDataProviderMock.fetch.mockResolvedValueOnce(
        getListInterestGroupDataObject(),
      );

      await interestGroupController.fetch({ take: 5, skip: 10 });

      expect(interestGroupDataProviderMock.fetch).toHaveBeenCalledWith({
        take: 5,
        skip: 10,
      });
    });

    test('Should pass the filter to the data provider', async () => {
      interestGroupDataProviderMock.fetch.mockResolvedValueOnce(
        getListInterestGroupDataObject(),
      );

      await interestGroupController.fetch({
        take: 8,
        skip: 0,
        filter: { userId: 'user-1' },
      });

      expect(interestGroupDataProviderMock.fetch).toHaveBeenCalledWith({
        take: 8,
        skip: 0,
        filter: { userId: 'user-1' },
      });
    });

    test('Should default to empty options', async () => {
      interestGroupDataProviderMock.fetch.mockResolvedValueOnce(
        getListInterestGroupDataObject(),
      );

      await interestGroupController.fetch();

      expect(interestGroupDataProviderMock.fetch).toHaveBeenCalledWith({});
    });
  });

  describe('Fetch by ID', () => {
    test('Should throw when the interest group is not found', async () => {
      interestGroupDataProviderMock.fetchById.mockResolvedValueOnce(null);

      await expect(
        interestGroupController.fetchById('not-found'),
      ).rejects.toThrow(NotFoundError);
    });

    test('Should return the interest group', async () => {
      interestGroupDataProviderMock.fetchById.mockResolvedValueOnce(
        getInterestGroupDataObject(),
      );

      const result = await interestGroupController.fetchById('id');

      expect(result).toEqual(getInterestGroupResponse());
    });
  });
});
