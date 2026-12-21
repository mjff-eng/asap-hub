import UserController from '../../src/controllers/user.controller';

export const userControllerMock = {
  fetch: jest.fn(),
  fetchById: jest.fn(),
  fetchByIdForAlgoliaList: jest.fn(),
  fetchUserIdsByLabMembershipId: jest.fn(),
  fetchUserIdsByLabMembershipDates: jest.fn(),
  fetchByCode: jest.fn(),
  fetchPublicUsers: jest.fn(),
  connectByCode: jest.fn(),
  update: jest.fn(),
  updateAvatar: jest.fn(),
  removeAvatar: jest.fn(),
  syncOrcidProfile: jest.fn(),
} as unknown as jest.Mocked<UserController>;
