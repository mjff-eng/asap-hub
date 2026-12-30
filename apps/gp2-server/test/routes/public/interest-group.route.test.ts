import { NotFoundError } from '@asap-hub/errors';
import supertest from 'supertest';
import { publicAppFactory } from '../../../src/publicApp';
import {
  getInterestGroupResponse,
  getListInterestGroupResponse,
  getListPublicInterestGroupResponse,
  getPublicInterestGroupResponse,
} from '../../fixtures/interest-group.fixtures';
import { loggerMock } from '../../mocks/logger.mock';
import { interestGroupControllerMock } from '../../mocks/interest-group.controller.mock';

describe('/interest-groups/ route', () => {
  const publicApp = publicAppFactory({
    interestGroupController: interestGroupControllerMock,
    cacheMiddleware: (_req, _res, next) => next(),
    logger: loggerMock,
  });

  afterEach(jest.clearAllMocks);

  describe('GET /interest-groups', () => {
    test('Should return 200 when no interest group exists', async () => {
      interestGroupControllerMock.fetch.mockResolvedValueOnce({
        items: [],
        total: 0,
      });

      const response = await supertest(publicApp).get(
        '/public/interest-groups',
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        total: 0,
        items: [],
      });
    });

    test('Should return the results correctly', async () => {
      interestGroupControllerMock.fetch.mockResolvedValueOnce(
        getListInterestGroupResponse(),
      );

      const response = await supertest(publicApp).get(
        '/public/interest-groups',
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(getListPublicInterestGroupResponse());
    });

    test('Should not expose the google drive link', async () => {
      interestGroupControllerMock.fetch.mockResolvedValueOnce(
        getListInterestGroupResponse(),
      );

      const response = await supertest(publicApp).get(
        '/public/interest-groups',
      );

      expect(response.body.items[0]).not.toHaveProperty('googleDrive');
    });

    test('Should not expose the google calendar id', async () => {
      interestGroupControllerMock.fetch.mockResolvedValueOnce(
        getListInterestGroupResponse(),
      );

      const response = await supertest(publicApp).get(
        '/public/interest-groups',
      );

      expect(response.body.items[0].calendar).toEqual({
        id: 'calendar-1',
        name: 'Interest group calendar',
      });
    });

    test('Should call the controller with the pagination parameters', async () => {
      interestGroupControllerMock.fetch.mockResolvedValueOnce({
        items: [],
        total: 0,
      });

      await supertest(publicApp)
        .get('/public/interest-groups')
        .query({ take: 15, skip: 5 });

      expect(interestGroupControllerMock.fetch).toHaveBeenCalledWith({
        take: 15,
        skip: 5,
      });
    });

    test('Should return 400 when the take parameter is invalid', async () => {
      const response = await supertest(publicApp)
        .get('/public/interest-groups')
        .query({ take: 'invalid' });

      expect(response.status).toBe(400);
      expect(interestGroupControllerMock.fetch).not.toHaveBeenCalled();
    });

    test('Should return 400 when an unknown parameter is sent', async () => {
      const response = await supertest(publicApp)
        .get('/public/interest-groups')
        .query({ foo: 'bar' });

      expect(response.status).toBe(400);
      expect(interestGroupControllerMock.fetch).not.toHaveBeenCalled();
    });

    test('Should return 500 when the controller fails', async () => {
      interestGroupControllerMock.fetch.mockRejectedValueOnce(
        new Error('Contentful is down'),
      );

      const response = await supertest(publicApp).get(
        '/public/interest-groups',
      );

      expect(response.status).toBe(500);
    });
  });

  describe('GET /interest-groups/:interestGroupId', () => {
    test('Should return 404 when the interest group does not exist', async () => {
      interestGroupControllerMock.fetchById.mockRejectedValueOnce(
        new NotFoundError(undefined, 'interest group with id not found'),
      );

      const response = await supertest(publicApp).get(
        '/public/interest-groups/interest-group-id',
      );

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: 'Not Found',
        message: 'interest group with id not found',
        statusCode: 404,
      });
    });

    test('Should return the interest group correctly', async () => {
      const interestGroupResponse = getInterestGroupResponse();
      interestGroupControllerMock.fetchById.mockResolvedValueOnce(
        interestGroupResponse,
      );

      const response = await supertest(publicApp).get(
        `/public/interest-groups/${interestGroupResponse.id}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(getPublicInterestGroupResponse());
      expect(interestGroupControllerMock.fetchById).toHaveBeenCalledWith(
        interestGroupResponse.id,
      );
    });

    test('Should return 500 when the controller fails', async () => {
      interestGroupControllerMock.fetchById.mockRejectedValueOnce(
        new Error('Contentful is down'),
      );

      const response = await supertest(publicApp).get(
        '/public/interest-groups/interest-group-id',
      );

      expect(response.status).toBe(500);
    });
  });
});
