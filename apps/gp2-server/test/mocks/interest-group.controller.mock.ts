import InterestGroupController from '../../src/controllers/interest-group.controller';

export const interestGroupControllerMock = {
  fetchById: jest.fn(),
  fetch: jest.fn(),
} as unknown as jest.Mocked<InterestGroupController>;
