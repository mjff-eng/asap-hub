import {
  Environment,
  gp2 as gp2Contentful,
  GraphQLClient,
  parseRichText,
  RichTextFromQuery,
} from '@asap-hub/contentful';
import { gp2 as gp2Model } from '@asap-hub/model';
import { cleanArray, parseUserDisplayName } from '@asap-hub/server-common';
import { parseTag, TagItem } from './tag.data-provider';
import { countMembers } from './transformers';
import { InterestGroupDataProvider } from './types';

export class InterestGroupContentfulDataProvider
  implements InterestGroupDataProvider
{
  constructor(
    private graphQLClient: GraphQLClient,
    private getRestClient: () => Promise<Environment>,
  ) {}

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

  // The leader and user lookups use the Management API because the Delivery
  // API drops unpublished entries. After a leader or user is unpublished, the
  // interest group still links to it, so `links_to_entry` still finds it.
  private async fetchByLeaderId(
    take: number,
    skip: number,
    leaderId: string,
  ): Promise<gp2Model.ListInterestGroupDataObject> {
    const environment = await this.getRestClient();
    const interestGroups = await environment.getEntries({
      content_type: 'interestGroups',
      links_to_entry: leaderId,
      limit: take,
      skip,
    });

    return {
      total: interestGroups.total,
      items: await this.fetchByIds(
        interestGroups.items.map(({ sys }) => sys.id),
      ),
    };
  }

  // `total` counts the user's leader entries, not interest groups, because
  // `skip` pages over leader entries. The caller loops until `skip >= total`,
  // so it still reaches every interest group the user leads.
  private async fetchByUserId(
    take: number,
    skip: number,
    userId: string,
  ): Promise<gp2Model.ListInterestGroupDataObject> {
    const environment = await this.getRestClient();
    const leaders = await environment.getEntries({
      content_type: 'interestGroupLeaders',
      links_to_entry: userId,
      limit: take,
      skip,
    });

    const interestGroupsByLeader = await Promise.all(
      leaders.items.map(({ sys }) =>
        environment.getEntries({
          content_type: 'interestGroups',
          links_to_entry: sys.id,
        }),
      ),
    );

    const interestGroupIds = [
      ...new Set(
        interestGroupsByLeader.flatMap(({ items }) =>
          items.map(({ sys }) => sys.id),
        ),
      ),
    ];

    return {
      total: leaders.total,
      items: await this.fetchByIds(interestGroupIds),
    };
  }

  // Interest groups that are not published are left out.
  private async fetchByIds(
    ids: string[],
  ): Promise<gp2Model.InterestGroupDataObject[]> {
    if (ids.length === 0) {
      return [];
    }

    const { interestGroupsCollection } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupsByIdsQuery,
      gp2Contentful.FetchInterestGroupsByIdsQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUPS_BY_IDS, { ids });

    return cleanArray(interestGroupsCollection?.items).map(
      parseInterestGroupToDataObject,
    );
  }

  async fetchById(
    id: string,
  ): Promise<gp2Model.InterestGroupDataObject | null> {
    const [{ interestGroups }, membersCountByProjectId] = await Promise.all([
      this.graphQLClient.request<
        gp2Contentful.FetchInterestGroupByIdQuery,
        gp2Contentful.FetchInterestGroupByIdQueryVariables
      >(gp2Contentful.FETCH_INTEREST_GROUP_BY_ID, { id }),
      this.fetchProjectsMembersCount(id),
    ]);

    if (!interestGroups) {
      return null;
    }

    const interestGroup = parseInterestGroupToDataObject(interestGroups);
    return {
      ...interestGroup,
      projects: interestGroup.projects.map((project) => ({
        ...project,
        membersCount: membersCountByProjectId[project.id] ?? 0,
      })),
    };
  }

  // Not in the shared fragment: the list queries use it too, and project
  // members would push them over Contentful's query complexity limit.
  private async fetchProjectsMembersCount(
    id: string,
  ): Promise<Record<string, number>> {
    const { interestGroups } = await this.graphQLClient.request<
      gp2Contentful.FetchInterestGroupProjectsMembersQuery,
      gp2Contentful.FetchInterestGroupProjectsMembersQueryVariables
    >(gp2Contentful.FETCH_INTEREST_GROUP_PROJECTS_MEMBERS, { id });

    return Object.fromEntries(
      cleanArray(interestGroups?.projectsCollection?.items).map((project) => [
        project.sys.id,
        countMembers(project.membersCollection),
      ]),
    );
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
        items: cleanArray(interestGroupsCollection.items).map(
          parseInterestGroupToDataObject,
        ),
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
        status: project.status as gp2Model.ProjectStatus,
      })) ?? [],
  tags:
    interestGroup.tagsCollection?.items
      .filter((tag): tag is TagItem => tag !== null)
      .map(parseTag) ?? [],
  addedDate: interestGroup.sys.firstPublishedAt,
  publishDate: interestGroup.sys.publishedAt,
  systemPublishedVersion: interestGroup.sys.publishedVersion || undefined,
});
