import { InterestGroupDataProvider } from '../../src/data-providers/types/interest-group.data-provider.type';

export const interestGroupDataProviderMock: jest.Mocked<InterestGroupDataProvider> =
  {
    fetchById: jest.fn(),
    fetch: jest.fn(),
  };
