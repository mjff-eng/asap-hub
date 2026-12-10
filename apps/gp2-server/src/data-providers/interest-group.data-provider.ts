import {
  gp2 as gp2Contentful,
  GraphQLClient,
  parseRichText,
  RichTextFromQuery,
} from '@asap-hub/contentful';
import { gp2 as gp2Model } from '@asap-hub/model';
import { parseUserDisplayName } from '@asap-hub/server-common';
import { parseTag, TagItem } from './tag.data-provider';
import { InterestGroupDataProvider } from './types';

export class InterestGroupContentfulDataProvider
  implements InterestGroupDataProvider
{
  constructor(private graphQLClient: GraphQLClient) {}

  async fetch({
    take = 50,
    skip = 0,
  }: gp2Model.FetchInterestGroupsOptions = {}): Promise<gp2Model.ListInterestGroupDataObject> {
    const { interestGroupsCollection } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupsQuery,
      gp2Contentful.FetchInterestGroupsQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUPS, {
      limit: take,
      skip,
      order: [gp2Contentful.InterestGroupsOrder.SysPublishedAtDesc],
    });

    if (!interestGroupsCollection) {
      return {
        total: 0,
        items: [],
      };
    }

    return {
      total: interestGroupsCollection.total,
      items: interestGroupsCollection.items
        .filter(
          (interestGroup): interestGroup is GraphQLInterestGroup =>
            interestGroup !== null,
        )
        .map(parseInterestGroupToDataObject),
    };
  }

  async fetchById(
    id: string,
  ): Promise<gp2Model.InterestGroupDataObject | null> {
    const { interestGroups } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupByIdQuery,
      gp2Contentful.FetchInterestGroupByIdQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUP_BY_ID, { id });

    return interestGroups
      ? parseInterestGroupToDataObject(interestGroups)
      : null;
  }
}

export type GraphQLInterestGroup = NonNullable<
  gp2Contentful.FetchInterestGroupByIdQuery['interestGroups']
>;

type GraphQLInterestGroupProject = NonNullable<
  NonNullable<GraphQLInterestGroup['projectsCollection']>['items'][number]
>;

const isInterestGroupLeaderRole = (
  role: string | null | undefined,
): role is gp2Model.InterestGroupLeaderRole =>
  gp2Model.interestGroupLeaderRole.includes(
    role as gp2Model.InterestGroupLeaderRole,
  );

const parseLeaders = (
  leadersCollection: GraphQLInterestGroup['leadersCollection'],
): gp2Model.InterestGroupLeader[] =>
  (leadersCollection?.items ?? []).reduce(
    (leaders: gp2Model.InterestGroupLeader[], leader) => {
      if (!leader?.user || !isInterestGroupLeaderRole(leader.role)) {
        return leaders;
      }

      return [
        ...leaders,
        {
          userId: leader.user.sys.id,
          firstName: leader.user.firstName ?? '',
          lastName: leader.user.lastName ?? '',
          displayName: parseUserDisplayName(
            leader.user.firstName ?? '',
            leader.user.lastName ?? '',
            undefined,
            leader.user.nickname ?? '',
          ),
          avatarUrl: leader.user.avatar?.url ?? undefined,
          role: leader.role,
          inactiveSinceDate: leader.inactiveSinceDate ?? undefined,
        },
      ];
    },
    [],
  );

export const parseInterestGroupToDataObject = (
  interestGroup: GraphQLInterestGroup,
): gp2Model.InterestGroupDataObject => ({
  id: interestGroup.sys.id,
  title: interestGroup.title ?? '',
  shortDescription: interestGroup.shortDescription ?? '',
  active: interestGroup.active ?? false,
  description: interestGroup.description
    ? parseRichText(interestGroup.description as RichTextFromQuery)
    : '',
  calendar: interestGroup.calendar
    ? {
        id: interestGroup.calendar.sys.id,
        name: interestGroup.calendar.name ?? '',
      }
    : undefined,
  leaders: parseLeaders(interestGroup.leadersCollection),
  contactEmail: interestGroup.contactEmail ?? '',
  googleDrive: interestGroup.googleDrive ?? undefined,
  projects:
    interestGroup.projectsCollection?.items
      .filter(
        (project): project is GraphQLInterestGroupProject => project !== null,
      )
      .map((project) => ({
        id: project.sys.id,
        title: project.title ?? '',
      })) ?? [],
  tags:
    interestGroup.tagsCollection?.items
      .filter((tag): tag is TagItem => tag !== null)
      .map(parseTag) ?? [],
  addedDate: interestGroup.sys.firstPublishedAt,
  publishDate: interestGroup.sys.publishedAt,
  systemPublishedVersion: interestGroup.sys.publishedVersion || undefined,
});
