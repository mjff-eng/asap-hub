import { DataProvider, gp2 as gp2Model } from '@asap-hub/model';

export type InterestGroupDataProvider = DataProvider<
  gp2Model.InterestGroupDataObject,
  gp2Model.InterestGroupDataObject,
  gp2Model.FetchInterestGroupsOptions
>;
