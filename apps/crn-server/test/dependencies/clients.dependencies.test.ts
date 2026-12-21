import { Environment } from '@asap-hub/contentful';
import {
  getContentfulDeliveryClient,
  getContentfulRestClientFactory,
} from '../../src/dependencies/clients.dependencies';

const mockEnvironment = {} as Environment;
const mockDeliveryClient = {};

jest.mock('@asap-hub/contentful', () => ({
  ...jest.requireActual('@asap-hub/contentful'),
  getRestClient: () => mockEnvironment,
  getCDAClient: () => mockDeliveryClient,
}));

describe('Contentful Rest Client Factory', () => {
  test('Should return Contentful Environment', async () => {
    const environment = await getContentfulRestClientFactory();

    expect(environment).toBe(mockEnvironment);
  });
});

describe('Contentful Delivery Client', () => {
  test('Should return the Contentful Delivery API client', () => {
    expect(getContentfulDeliveryClient()).toBe(mockDeliveryClient);
  });
});
