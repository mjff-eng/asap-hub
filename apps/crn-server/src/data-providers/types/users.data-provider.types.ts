import {
  DataProvider,
  FetchUsersOptions,
  ListPublicUserDataObject,
  UserCreateDataObject,
  UserDataObject,
  UserListItemDataObject,
  UserUpdateDataObject,
} from '@asap-hub/model';

export type UserDataProvider = DataProvider<
  UserDataObject,
  UserListItemDataObject,
  FetchUsersOptions,
  UserCreateDataObject,
  null,
  UserUpdateDataObject,
  { suppressConflict?: boolean; polling?: boolean }
> & {
  fetchPublicUsers: (
    options: FetchUsersOptions,
  ) => Promise<ListPublicUserDataObject>;
  fetchById: (
    id: string,
    publicUser: boolean,
  ) => Promise<UserDataObject | null>;
  fetchByIdForAlgoliaList: (
    id: string,
  ) => Promise<UserListItemDataObject | null>;
  fetchUserIdsByLabMembershipId: (id: string) => Promise<string[]>;
  fetchUserIdsByLabMembershipDates: (
    from: string,
    to: string,
  ) => Promise<string[]>;
};
