import { NotFoundError } from '@asap-hub/errors';
import { gp2 } from '@asap-hub/model';
import { AuthHandler } from '@asap-hub/server-common';
import supertest from 'supertest';
import { appFactory } from '../../src/app';
import { getInterestGroupResponse } from '../fixtures/interest-group.fixtures';
import { getUserResponse } from '../fixtures/user.fixtures';
import { interestGroupControllerMock } from '../mocks/interest-group.controller.mock';
import { loggerMock } from '../mocks/logger.mock';

describe('/interest-group/ route', () => {
  const loggedUser: gp2.UserResponse = { ...getUserResponse(), id: '11' };
  const authHandlerMock: AuthHandler = (req, _res, next) => {
    req.loggedInUser = loggedUser;
    next();
  };
  const app = appFactory({
    interestGroupController: interestGroupControllerMock,
    authHandler: authHandlerMock,
    logger: loggerMock,
  });

  afterEach(jest.resetAllMocks);

  describe('GET /interest-group/{interest_group_id}', () => {
    test('Should return 404 when the interest group does not exist', async () => {
      interestGroupControllerMock.fetchById.mockRejectedValueOnce(
        new NotFoundError(undefined, 'not found'),
      );

      const { status } = await supertest(app).get('/interest-group/123');

      expect(status).toBe(404);
    });

    test('Should return the results correctly', async () => {
      interestGroupControllerMock.fetchById.mockResolvedValueOnce(
        getInterestGroupResponse(),
      );

      const { status, body } = await supertest(app).get('/interest-group/123');

      expect(status).toBe(200);
      expect(body).toEqual(getInterestGroupResponse());
    });

    test('Should call the controller with the right parameter', async () => {
      interestGroupControllerMock.fetchById.mockResolvedValueOnce(
        getInterestGroupResponse(),
      );

      await supertest(app).get('/interest-group/abc123');

      expect(interestGroupControllerMock.fetchById).toHaveBeenCalledWith(
        'abc123',
      );
    });
  });
});
