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
    filter,
  }: gp2Model.FetchInterestGroupsOptions = {}): Promise<gp2Model.ListInterestGroupDataObject> {
    if (filter?.userId) {
      return this.fetchByUserId(take, skip, filter.userId);
    }

    if (filter?.projectId) {
      return this.fetchByProjectId(take, skip, filter.projectId);
    }

    if (filter?.leaderId) {
      return this.fetchByLeaderId(take, skip, filter.leaderId);
    }

    const { interestGroupsCollection } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupsQuery,
      gp2Contentful.FetchInterestGroupsQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUPS, {
      limit: take,
      skip,
      order: [gp2Contentful.InterestGroupsOrder.SysPublishedAtDesc],
    });

    return parseInterestGroupsCollection(interestGroupsCollection);
  }

  private async fetchByProjectId(
    take: number,
    skip: number,
    projectId: string,
  ): Promise<gp2Model.ListInterestGroupDataObject> {
    const { interestGroupsCollection } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupsByProjectQuery,
      gp2Contentful.FetchInterestGroupsByProjectQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUPS_BY_PROJECT, {
      limit: take,
      skip,
      projectId,
    });

    return parseInterestGroupsCollection(interestGroupsCollection);
  }

  private async fetchByLeaderId(
    take: number,
    skip: number,
    leaderId: string,
  ): Promise<gp2Model.ListInterestGroupDataObject> {
    const { interestGroupLeaders } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupsByLeaderQuery,
      gp2Contentful.FetchInterestGroupsByLeaderQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUPS_BY_LEADER, {
      limit: take,
      skip,
      leaderId,
    });

    return parseInterestGroupsCollection(
      interestGroupLeaders?.linkedFrom?.interestGroupsCollection,
    );
  }

  // `total` counts the user's leader entries, not interest groups, because
  // `skip` pages over leader entries. The caller loops until `skip >= total`,
  // so it still reaches every interest group the user leads.
  private async fetchByUserId(
    take: number,
    skip: number,
    userId: string,
  ): Promise<gp2Model.ListInterestGroupDataObject> {
    const { interestGroupLeadersCollection } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupsByUserQuery,
      gp2Contentful.FetchInterestGroupsByUserQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUPS_BY_USER, {
      limit: take,
      skip,
      userId,
    });

    if (!interestGroupLeadersCollection) {
      return { total: 0, items: [] };
    }

    const interestGroups = interestGroupLeadersCollection.items
      .flatMap(
        (leader) => leader?.linkedFrom?.interestGroupsCollection?.items ?? [],
      )
      .filter(
        (interestGroup): interestGroup is GraphQLInterestGroup =>
          interestGroup !== null,
      )
      .filter(
        (interestGroup, index, all) =>
          all.findIndex(({ sys }) => sys.id === interestGroup.sys.id) === index,
      );

    return {
      total: interestGroupLeadersCollection.total,
      items: interestGroups.map(parseInterestGroupToDataObject),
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

const parseInterestGroupsCollection = (
  interestGroupsCollection:
    | {
        total: number;
        items: (GraphQLInterestGroup | null)[];
      }
    | null
    | undefined,
): gp2Model.ListInterestGroupDataObject =>
  interestGroupsCollection
    ? {
        total: interestGroupsCollection.total,
        items: interestGroupsCollection.items
          .filter(
            (interestGroup): interestGroup is GraphQLInterestGroup =>
              interestGroup !== null,
          )
          .map(parseInterestGroupToDataObject),
      }
    : { total: 0, items: [] };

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
