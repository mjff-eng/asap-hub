import {
  addLocaleToFields,
  Environment,
  getLinkEntities,
  getLinkEntity,
  gp2 as gp2Contentful,
  GraphQLClient,
  patchAndPublish,
  pollContentfulGql,
} from '@asap-hub/contentful';
import { gp2 as gp2Model } from '@asap-hub/model';
import { parseUserDisplayName } from '@asap-hub/server-common';
import logger from '../utils/logger';
import { parseTag, TagItem } from './tag.data-provider';
import { isSharingStatus } from './transformers';
import { OutputDataProvider, UpdateOutputOptions } from './types';

export type OutputItem = NonNullable<
  NonNullable<
    gp2Contentful.FetchOutputsQuery['outputsCollection']
  >['items'][number]
>;

const COLLECTION_PAGE_SIZE = 100;

type PaginatedCollection<Item> =
  | { total?: number; items: Item[] }
  | null
  | undefined;

// Output queries cap each collection to stay within Contentful's query
// complexity budget, so the items past the cap are fetched in pages.
const fetchRemainingCollectionItems = async <Item>(
  collection: PaginatedCollection<Item>,
  fetchPage: (skip: number) => Promise<PaginatedCollection<Item>>,
): Promise<Item[]> => {
  const items = [...(collection?.items ?? [])];
  const total = collection?.total ?? items.length;

  while (items.length < total) {
    const page = await fetchPage(items.length);
    const pageItems = page?.items ?? [];
    // The collection can shrink between requests if the output is edited.
    if (pageItems.length === 0) {
      break;
    }
    items.push(...pageItems);
  }

  return items;
};

const withItems = <Collection extends { items: unknown[] }>(
  collection: Collection | null | undefined,
  items: Collection['items'],
) => collection && { ...collection, items };

export class OutputContentfulDataProvider implements OutputDataProvider {
  constructor(
    private graphQLClient: GraphQLClient,
    private getRestClient: () => Promise<Environment>,
  ) {}
  private fetchOutputById(id: string) {
    return this.graphQLClient.request<
      gp2Contentful.FetchOutputByIdQuery,
      gp2Contentful.FetchOutputByIdQueryVariables
    >(gp2Contentful.FETCH_OUTPUT_BY_ID, { id });
  }
  async fetchById(id: string) {
    const outputGraphqlResponse = await this.fetchOutputById(id);

    const { outputs } = outputGraphqlResponse;

    return outputs
      ? parseContentfulGraphQLOutput(await this.fetchRemainingItems(outputs))
      : null;
  }

  private async fetchRemainingItems(output: OutputItem): Promise<OutputItem> {
    const { id } = output.sys;
    const linkedFromOutputs = output.linkedFrom?.outputsCollection;

    const [authors, relatedOutputs, linkedFromOutputItems, relatedEvents] =
      await Promise.all([
        fetchRemainingCollectionItems(output.authorsCollection, (skip) =>
          this.fetchAuthorsPage(id, skip),
        ),
        fetchRemainingCollectionItems(output.relatedOutputsCollection, (skip) =>
          this.fetchRelatedOutputsPage(id, skip),
        ),
        fetchRemainingCollectionItems(linkedFromOutputs, (skip) =>
          this.fetchLinkedFromOutputsPage(id, skip),
        ),
        fetchRemainingCollectionItems(output.relatedEventsCollection, (skip) =>
          this.fetchRelatedEventsPage(id, skip),
        ),
      ]);

    return {
      ...output,
      authorsCollection: withItems(output.authorsCollection, authors),
      relatedOutputsCollection: withItems(
        output.relatedOutputsCollection,
        relatedOutputs,
      ),
      linkedFrom: output.linkedFrom && {
        ...output.linkedFrom,
        outputsCollection: withItems(linkedFromOutputs, linkedFromOutputItems),
      },
      relatedEventsCollection: withItems(
        output.relatedEventsCollection,
        relatedEvents,
      ),
    };
  }

  private async fetchAuthorsPage(id: string, skip: number) {
    const { outputs } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputAuthorsQuery,
      gp2Contentful.FetchOutputAuthorsQueryVariables
    >(gp2Contentful.FETCH_OUTPUT_AUTHORS, {
      id,
      skip,
      limit: COLLECTION_PAGE_SIZE,
    });
    return outputs?.authorsCollection;
  }

  private async fetchRelatedOutputsPage(id: string, skip: number) {
    const { outputs } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputRelatedOutputsQuery,
      gp2Contentful.FetchOutputRelatedOutputsQueryVariables
    >(gp2Contentful.FETCH_OUTPUT_RELATED_OUTPUTS, {
      id,
      skip,
      limit: COLLECTION_PAGE_SIZE,
    });
    return outputs?.relatedOutputsCollection;
  }

  private async fetchLinkedFromOutputsPage(id: string, skip: number) {
    const { outputs } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputLinkedFromOutputsQuery,
      gp2Contentful.FetchOutputLinkedFromOutputsQueryVariables
    >(gp2Contentful.FETCH_OUTPUT_LINKED_FROM_OUTPUTS, {
      id,
      skip,
      limit: COLLECTION_PAGE_SIZE,
    });
    return outputs?.linkedFrom?.outputsCollection;
  }

  private async fetchRelatedEventsPage(id: string, skip: number) {
    const { outputs } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputRelatedEventsQuery,
      gp2Contentful.FetchOutputRelatedEventsQueryVariables
    >(gp2Contentful.FETCH_OUTPUT_RELATED_EVENTS, {
      id,
      skip,
      limit: COLLECTION_PAGE_SIZE,
    });
    return outputs?.relatedEventsCollection;
  }

  async fetch({
    take = 8,
    skip = 0,
    search,
    filter,
  }: gp2Model.FetchOutputOptions) {
    const outputs = await this.fetchOutputs(take, skip, {
      filter,
      search,
    });

    if (!outputs) {
      logger.warn('Outputs returned null');
      return {
        total: 0,
        items: [],
      };
    }

    const items = await Promise.all(
      outputs.items
        .filter((item): item is OutputItem => item !== null)
        .map((item) => this.fetchRemainingItems(item)),
    );

    return {
      total: outputs.total,
      items: items.map(parseContentfulGraphQLOutput),
    };
  }

  private async fetchOutputs(
    take: number,
    skip: number,
    { search, filter }: gp2Model.FetchOutputOptions,
  ) {
    if (filter?.workingGroupId) {
      return this.fetchOutputsByWorkingGroupId(
        take,
        skip,
        filter.workingGroupId,
      );
    }
    if (filter?.projectId) {
      return this.fetchOutputsByProjectId(take, skip, filter.projectId);
    }
    if (filter?.authorId) {
      return this.fetchOutputsByUserId(take, skip, filter.authorId);
    }

    if (filter?.externalAuthorId) {
      return this.fetchOutputsByExternalUserId(
        take,
        skip,
        filter.externalAuthorId,
      );
    }

    if (filter?.eventId) {
      return this.fetchOutputsByEventId(take, skip, filter.eventId);
    }
    const searchWhere = search ? getSearchWhere(search) : [];
    const filterWhere = filter ? getFilterWhere(filter) : [];
    const where = [...searchWhere, ...filterWhere];

    const { outputsCollection } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputsQuery,
      gp2Contentful.FetchOutputsQueryVariables
    >(gp2Contentful.FETCH_OUTPUTS, {
      limit: take,
      skip,
      where: where.length ? { AND: where } : {},
      order: [gp2Contentful.OutputsOrder.AddedDateDesc],
    });
    return outputsCollection;
  }

  private async fetchOutputsByUserId(take: number, skip: number, id: string) {
    const { users } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputsByUserIdQuery,
      gp2Contentful.FetchOutputsByUserIdQueryVariables
    >(gp2Contentful.FETCH_OUTPUTS_BY_USER_ID, {
      limit: take,
      skip,
      id,
    });
    return users?.linkedFrom?.outputsCollection;
  }

  private async fetchOutputsByExternalUserId(
    take: number,
    skip: number,
    id: string,
  ) {
    const { externalUsers } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputsByExternalUserIdQuery,
      gp2Contentful.FetchOutputsByExternalUserIdQueryVariables
    >(gp2Contentful.FETCH_OUTPUTS_BY_EXTERNAL_USER_ID, {
      limit: take,
      skip,
      id,
    });
    return externalUsers?.linkedFrom?.outputsCollection;
  }

  private async fetchOutputsByProjectId(
    take: number,
    skip: number,
    id: string,
  ) {
    const { projects } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputsByProjectIdQuery,
      gp2Contentful.FetchOutputsByProjectIdQueryVariables
    >(gp2Contentful.FETCH_OUTPUTS_BY_PROJECT_ID, {
      limit: take,
      skip,
      id,
    });
    return projects?.linkedFrom?.outputsCollection;
  }

  private async fetchOutputsByEventId(take: number, skip: number, id: string) {
    const { events } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputsByEventIdQuery,
      gp2Contentful.FetchOutputsByEventIdQueryVariables
    >(gp2Contentful.FETCH_OUTPUTS_BY_EVENT_ID, {
      limit: take,
      skip,
      id,
    });
    return events?.linkedFrom?.outputsCollection;
  }

  private async fetchOutputsByWorkingGroupId(
    take: number,
    skip: number,
    id: string,
  ) {
    const { workingGroups } = await this.graphQLClient.request<
      gp2Contentful.FetchOutputsByWorkingGroupIdQuery,
      gp2Contentful.FetchOutputsByWorkingGroupIdQueryVariables
    >(gp2Contentful.FETCH_OUTPUTS_BY_WORKING_GROUP_ID, {
      limit: take,
      skip,
      id,
    });
    return workingGroups?.linkedFrom?.outputsCollection;
  }

  async create({
    workingGroupIds,
    projectIds,
    mainEntityId,
    ...data
  }: gp2Model.OutputCreateDataObject) {
    if (!mainEntityId) {
      throw new Error('invalid related entities');
    }
    const environment = await this.getRestClient();

    const fields = cleanOutput(data);
    const outputEntry = await environment.createEntry('outputs', {
      fields: addLocaleToFields({
        ...fields,
        relatedEntities: getLinkEntities([
          mainEntityId as string,
          ...(workingGroupIds || []),
          ...(projectIds || []),
        ]),
      }),
    });
    await outputEntry.publish();

    return outputEntry.sys.id;
  }

  async update(
    id: string,
    {
      workingGroupIds,
      projectIds,
      mainEntityId,
      ...input
    }: gp2Model.OutputUpdateDataObject,
    updateOptions?: UpdateOutputOptions,
  ) {
    const environment = await this.getRestClient();
    const entry = await environment.getEntry(id);
    const interestGroupIds = await getLinkedInterestGroupIds(
      environment,
      entry.fields.relatedEntities?.['en-US'],
    );
    const data = input;

    if (updateOptions?.newVersion) {
      const versionEntry = await environment.createEntry('outputVersion', {
        fields: addLocaleToFields({
          ...updateOptions.newVersion,
        }),
      });
      await versionEntry.publish();

      const { id: versionId } = versionEntry.sys;

      data.versions = entry.fields?.versions?.['en-US']
        ? [
            ...entry.fields.versions['en-US']
              .filter(
                (version: { sys: { id: string } } | null) => version !== null,
              )
              .map(({ sys }: { sys: { id: string } }) => sys.id),
            versionId,
          ]
        : [versionId];
    }

    const fields = cleanOutput(data);
    const result = await patchAndPublish(entry, {
      ...fields,
      relatedEntities: getLinkEntities([
        mainEntityId as string,
        ...(workingGroupIds || []),
        ...(projectIds || []),
        ...interestGroupIds,
      ]),
    });

    const fetchEventById = () => this.fetchOutputById(id);
    await pollContentfulGql<gp2Contentful.FetchOutputByIdQuery>(
      result.sys.publishedVersion ?? Infinity,
      fetchEventById,
      'outputs',
    );
  }
}

const getLinkedInterestGroupIds = async (
  environment: Environment,
  linkedEntities: Array<{ sys: { id: string } }> = [],
) => {
  if (linkedEntities.length === 0) {
    return [];
  }
  const { items } = await environment.getEntries({
    content_type: 'interestGroups',
    'sys.id[in]': linkedEntities.map(({ sys }) => sys.id).join(','),
  });
  return items.map(({ sys }) => sys.id);
};

const getType = (
  documentType: gp2Model.OutputDocumentType,
  type?: string | null,
) => (documentType === 'Article' ? (type as gp2Model.OutputType) : undefined);

const getSubType = (
  documentType: gp2Model.OutputDocumentType,
  type?: gp2Model.OutputType,
  subtype?: string | null,
) =>
  documentType === 'Article' && type === 'Research'
    ? (subtype as gp2Model.OutputSubtype)
    : undefined;

const getEntity = (entity?: ProjectOrWorkingGroup | null) =>
  entity
    ? {
        type: entity.__typename,
        id: entity.sys.id,
        title: entity.title ?? '',
      }
    : ({} as gp2Model.OutputOwner);
type GraphQLEntities = NonNullable<
  OutputItem['relatedEntitiesCollection']
>['items'];
type GraphQLEntity = NonNullable<GraphQLEntities[number]>;
type ProjectOrWorkingGroupTypename = 'Projects' | 'WorkingGroups';
type ProjectOrWorkingGroup = Extract<
  GraphQLEntity,
  { __typename: ProjectOrWorkingGroupTypename }
>;

export const isProjectOrWorkingGroup = <
  T extends { __typename?: string } | null | undefined,
>(
  entity: T,
): entity is Extract<
  NonNullable<T>,
  { __typename: ProjectOrWorkingGroupTypename }
> =>
  entity?.__typename === 'Projects' || entity?.__typename === 'WorkingGroups';

const getRelatedEntities = (relatedEntities?: ProjectOrWorkingGroup[]) =>
  relatedEntities?.reduce(
    (acc, entity) => ({
      ...acc,
      [entity.__typename === 'Projects' ? 'projects' : 'workingGroups']: [
        ...(entity.__typename === 'Projects'
          ? acc.projects
          : acc.workingGroups),
        {
          id: entity.sys.id,
          title: entity.title,
        },
      ],
    }),
    {
      projects: [] as gp2Model.OutputOwner[],
      workingGroups: [] as gp2Model.OutputOwner[],
    },
  );

type GraphQLEvents = NonNullable<
  OutputItem['relatedEventsCollection']
>['items'];
type GraphQLEvent = NonNullable<GraphQLEvents[number]>;
const getRelatedEvents = (relatedEvents?: GraphQLEvents) =>
  relatedEvents
    ?.filter((event): event is GraphQLEvent => event !== null)
    .map((event) => ({
      id: event.sys.id,
      title: event?.title || '',
      endDate: event.endDate || '',
    })) || [];

type GraphQLCohorts = NonNullable<
  OutputItem['contributingCohortsCollection']
>['items'];
type GraphQLCohort = NonNullable<GraphQLCohorts[number]>;
const getCohorts = (cohorts?: GraphQLCohorts) =>
  cohorts
    ?.filter((cohort): cohort is GraphQLCohort => cohort !== null)
    .map((cohort) => ({
      id: cohort.sys.id,
      name: cohort.name ?? '',
      studyLink: cohort.studyLink ?? undefined,
    })) || [];

type GraphQLAuthors = NonNullable<OutputItem['authorsCollection']>['items'];
type GraphQLAuthor = NonNullable<GraphQLAuthors[number]>;
const getAuthors = (authors?: GraphQLAuthors) =>
  authors
    ?.filter(
      (author) => author?.__typename !== 'Users' || author.onboarded !== false,
    )
    .filter((author): author is GraphQLAuthor => author !== null)
    .map((author) =>
      author.__typename === 'Users'
        ? {
            id: author.sys.id,
            firstName: author.firstName ?? '',
            lastName: author.lastName ?? '',
            displayName: parseUserDisplayName(
              author.firstName ?? '',
              author.lastName ?? '',
              undefined,
              author.nickname ?? '',
            ),
            email: author.email ?? '',
            onboarded: author.onboarded ?? true,
            avatarUrl: author.avatar?.url ?? undefined,
            alumniSinceDate: author.alumniSinceDate ?? undefined,
          }
        : {
            id: author.sys.id,
            displayName: author.name || '',
          },
    ) || [];

type GraphQLOutputs = NonNullable<
  OutputItem['relatedOutputsCollection']
>['items'];
type GraphQLOutput = NonNullable<GraphQLOutputs[number]>;
export const getRelatedOutputs = (outputs?: GraphQLOutputs) =>
  outputs
    ?.filter(
      (output): output is GraphQLOutput =>
        output !== null &&
        output.documentType !== null &&
        output.title !== null,
    )
    .map(({ sys, documentType, title, type, relatedEntitiesCollection }) => {
      const entity = relatedEntitiesCollection?.items.find(
        isProjectOrWorkingGroup,
      );
      return {
        id: sys.id,
        title: title ?? '',
        documentType: documentType as gp2Model.OutputDocumentType,
        ...(type ? { type: type as gp2Model.OutputType } : {}),
        entity: entity ? getEntity(entity) : undefined,
      };
    }) || [];
type GraphQLOutputVersions = NonNullable<
  OutputItem['versionsCollection']
>['items'];
type GraphQLOutputVersion = NonNullable<GraphQLOutputVersions[number]>;
export const getOutputVersions = (items?: GraphQLOutputVersions) =>
  items
    ?.filter((output): output is GraphQLOutputVersion => output !== null)
    .map((output: GraphQLOutputVersion) => ({
      id: output?.sys.id || '',
      title: output?.title || '',
      link: output?.link || '',
      type: getType(
        output.documentType as gp2Model.OutputDocumentType,
        output.type,
      ),
      documentType: output.documentType as gp2Model.OutputDocumentType,
      addedDate: output?.addedDate || '',
      rrid: output?.rrid || '',
      accessionNumber: output?.accessionNumber || '',
      doi: output?.doi || '',
    })) || [];
export const parseContentfulGraphQLOutput = (
  data: OutputItem,
): gp2Model.OutputDataObject => {
  const documentType = data.documentType as gp2Model.OutputDocumentType;
  const type = getType(documentType, data.type);
  const subtype = getSubType(documentType, type, data.subtype);
  const authors = getAuthors(data.authorsCollection?.items);
  const relatedOutputs = [
    ...getRelatedOutputs(data.relatedOutputsCollection?.items),
    ...getRelatedOutputs(data.linkedFrom?.outputsCollection?.items),
  ];
  const relatedEntityItems = data.relatedEntitiesCollection?.items.filter(
    isProjectOrWorkingGroup,
  );
  const mainEntity = getEntity(relatedEntityItems?.[0]);
  const relatedEntities = getRelatedEntities(relatedEntityItems);
  const relatedEvents = getRelatedEvents(data.relatedEventsCollection?.items);
  const contributingCohorts = getCohorts(
    data.contributingCohortsCollection?.items,
  );
  const versions = getOutputVersions(data.versionsCollection?.items);
  const projects =
    relatedEntities && relatedEntities.projects.length !== 0
      ? relatedEntities?.projects
      : undefined;
  const workingGroups =
    relatedEntities && relatedEntities.workingGroups.length !== 0
      ? relatedEntities?.workingGroups
      : undefined;

  const tags =
    data.tagsCollection?.items
      .filter((tag): tag is TagItem => tag !== null)
      .map(parseTag) ?? [];
  return {
    id: data.sys.id,
    systemPublishedVersion: data.sys.publishedVersion ?? undefined,
    shortDescription: data.shortDescription ?? '',
    created: data.sys.firstPublishedAt,
    link: data.link ?? undefined,
    documentType,
    type,
    subtype,
    title: data.title ?? '',
    description: data.description ?? '',
    gp2Supported: data.gp2Supported as gp2Model.DecisionOption,
    sharingStatus:
      data.sharingStatus && isSharingStatus(data.sharingStatus)
        ? data.sharingStatus
        : 'GP2 Only',
    publishDate: data.publishDate ?? undefined,
    addedDate: data.addedDate ?? '',
    lastUpdatedPartial:
      data.lastUpdatedPartial ??
      data.sys.publishedAt ??
      data.sys.firstPublishedAt,
    authors,
    tags,
    doi: data.doi ?? undefined,
    rrid: data.rrid ?? undefined,
    accessionNumber: data.accessionNumber ?? undefined,
    projects,
    workingGroups,
    mainEntity,
    contributingCohorts,
    relatedOutputs,
    relatedEvents,
    versions,
  };
};

const getFilterWhere = ({
  title,
  documentType,
  link,
  gp2Supported,
  sharingStatus,
}: gp2Model.FetchOutputFilter) => [
  ...(title ? [{ title }] : []),
  ...(documentType ? [{ documentType_in: documentType }] : []),
  ...(link ? [{ link }] : []),
  ...(gp2Supported ? [{ gp2Supported }] : []),
  ...(sharingStatus ? [{ sharingStatus }] : []),
];
const getSearchWhere = (search: string) => {
  type SearchFields = Pick<gp2Contentful.OutputsFilter, 'title_contains'>;
  const where = search
    .split(' ')
    .filter(Boolean) // removes whitespaces
    .reduce<SearchFields[]>(
      (acc, word: string) => [...acc, { title_contains: word }],
      [],
    );
  return [{ OR: where }];
};
const linkEntityValue = (value: string | string[]) =>
  Array.isArray(value)
    ? value.map((id) => getLinkEntity(id))
    : getLinkEntity(value);

const cleanOutput = (
  outputToUpdate: Omit<
    gp2Model.OutputUpdateDataObject | gp2Model.OutputCreateDataObject,
    'mainEntityId'
  >,
) =>
  Object.entries(outputToUpdate).reduce(
    (acc, [key, value]) => {
      switch (key) {
        case 'authors':
          return {
            ...acc,
            authors: (value as gp2Model.OutputUpdateDataObject['authors']).map(
              (author) =>
                getLinkEntity(
                  author.userId || (author.externalUserId as string),
                ),
            ),
          };
        case 'createdBy':
          return {
            ...acc,
            createdBy: linkEntityValue(value as string),
            updatedBy: linkEntityValue(value as string),
          };
        case 'updatedBy':
          return { ...acc, updatedBy: linkEntityValue(value as string) };
        case 'tagIds':
          return { ...acc, tags: linkEntityValue(value as string[]) };
        case 'contributingCohortIds':
          return {
            ...acc,
            contributingCohorts: linkEntityValue(value as string[]),
          };
        case 'relatedOutputIds':
          return { ...acc, relatedOutputs: linkEntityValue(value as string[]) };
        case 'relatedEventIds':
          return { ...acc, relatedEvents: linkEntityValue(value as string[]) };
        case 'versions':
          return {
            ...acc,
            versions: value ? getLinkEntities(value as string[]) : undefined,
          };
        default:
          return { ...acc, [key]: value };
      }
    },
    {} as { [key: string]: unknown },
  );
