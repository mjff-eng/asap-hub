import { NotFoundError } from '@asap-hub/errors';
import { gp2 } from '@asap-hub/model';
import { InterestGroupDataProvider } from '../data-providers/types/interest-group.data-provider.type';

export default class InterestGroupController {
  constructor(private interestGroupDataProvider: InterestGroupDataProvider) {}

  async fetch(
    options: gp2.FetchInterestGroupsOptions = {},
  ): Promise<gp2.ListInterestGroupResponse> {
    return this.interestGroupDataProvider.fetch(options);
  }

  async fetchById(id: string): Promise<gp2.InterestGroupResponse> {
    const interestGroup = await this.interestGroupDataProvider.fetchById(id);

    if (!interestGroup) {
      throw new NotFoundError(
        undefined,
        `interest group with id ${id} not found`,
      );
    }

    return interestGroup;
  }
}
