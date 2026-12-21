import { getDataProviderMock } from './data-provider.mock';

export const userDataProviderMock = {
  ...getDataProviderMock(),
  fetchPublicUsers: jest.fn(),
  fetchByIdForAlgoliaList: jest.fn(),
  fetchUserIdsByLabMembershipId: jest.fn(),
  fetchUserIdsByLabMembershipDates: jest.fn(),
};
