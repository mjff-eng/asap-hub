import { FetchPaginationOptions, ListResponse } from '../common';
import { Calendar } from './common';
import { ProjectStatus } from './project';
import { TagDataObject } from './tag';

export const interestGroupStatus = ['Active', 'Inactive'] as const;
export type InterestGroupStatus = (typeof interestGroupStatus)[number];

export const interestGroupLeaderRole = ['Chair', 'Project Manager'] as const;
export type InterestGroupLeaderRole = (typeof interestGroupLeaderRole)[number];

export const isInterestGroupLeaderRole = (
  role: string | null | undefined,
): role is InterestGroupLeaderRole =>
  interestGroupLeaderRole.includes(role as InterestGroupLeaderRole);

export type InterestGroupLeader = {
  userId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string;
  role: InterestGroupLeaderRole;
  inactiveSinceDate?: string;
};

export type InterestGroupProject = {
  id: string;
  title: string;
  status: ProjectStatus;
  // Only in the interest group detail.
  membersCount?: number;
};

export type InterestGroupDataObject = {
  id: string;
  title: string;
  shortDescription: string;
  active: boolean;
  description: string;
  calendar?: Calendar;
  leaders: InterestGroupLeader[];
  contactEmail: string;
  googleDrive?: string;
  projects: InterestGroupProject[];
  tags: TagDataObject[];
  addedDate: string;
  publishDate: string;
  systemPublishedVersion?: number;
};

export type ListInterestGroupDataObject = ListResponse<InterestGroupDataObject>;

export type InterestGroupResponse = InterestGroupDataObject;
export type ListInterestGroupResponse = ListResponse<InterestGroupResponse>;

export type FetchInterestGroupFilter = {
  userId?: string;
  projectId?: string;
  leaderId?: string;
};

export type FetchInterestGroupsOptions = FetchPaginationOptions & {
  filter?: FetchInterestGroupFilter;
};

export type PublicInterestGroupResponse = Pick<
  InterestGroupResponse,
  | 'id'
  | 'title'
  | 'shortDescription'
  | 'active'
  | 'description'
  | 'calendar'
  | 'leaders'
  | 'contactEmail'
  | 'tags'
  | 'addedDate'
  | 'publishDate'
  | 'systemPublishedVersion'
> & {
  projects: Pick<InterestGroupProject, 'id' | 'title'>[];
  lastModifiedDate: string;
};

export type ListPublicInterestGroupResponse =
  ListResponse<PublicInterestGroupResponse>;
