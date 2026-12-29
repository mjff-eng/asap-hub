import type { ContentfulWebhookPayload } from '@asap-hub/contentful';
import { gp2 as gp2Contentful } from '@asap-hub/contentful';
import type { WebhookDetail } from '@asap-hub/model';
import { gp2 as gp2Model } from '@asap-hub/model';
import { EventBridgeEvent } from 'aws-lambda';
import { createEventBridgeEventMock } from '../helpers/events';

export const getContentfulGraphqlInterestGroup = (
  props: Partial<
    NonNullable<gp2Contentful.FetchInterestGroupByIdQuery['interestGroups']>
  > = {},
): NonNullable<
  gp2Contentful.FetchInterestGroupByIdQuery['interestGroups']
> => ({
  sys: {
    id: 'interest-group-1',
    firstPublishedAt: '2026-01-01T10:00:00.000Z',
    publishedAt: '2026-02-01T10:00:00.000Z',
    publishedVersion: 3,
  },
  title: 'An interest group',
  shortDescription: 'Short description',
  active: true,
  description: {
    json: {
      nodeType: 'document',
      data: {},
      content: [
        {
          nodeType: 'paragraph',
          data: {},
          content: [
            {
              nodeType: 'text',
              value: 'longer description',
              marks: [],
              data: {},
            },
          ],
        },
      ],
    },
    links: {
      entries: {
        inline: [],
      },
      assets: {
        block: [],
      },
    },
  },
  calendar: {
    sys: {
      id: 'calendar-1',
    },
    name: 'Interest group calendar',
    googleCalendarId: 'interest-group@group.calendar.google.com',
  },
  leadersCollection: {
    items: [
      {
        sys: {
          id: 'leader-1',
        },
        role: 'Chair',
        inactiveSinceDate: null,
        user: {
          sys: {
            id: 'user-1',
          },
          firstName: 'Tony',
          nickname: 'Iron Man',
          lastName: 'Stark',
          avatar: {
            url: 'https://images.ctfassets.net/tony-stark.png',
          },
        },
      },
      {
        sys: {
          id: 'leader-2',
        },
        role: 'Project Manager',
        inactiveSinceDate: '2026-03-01T10:00:00.000Z',
        user: {
          sys: {
            id: 'user-2',
          },
          firstName: 'Peter',
          nickname: null,
          lastName: 'Parker',
          avatar: null,
        },
      },
    ],
  },
  contactEmail: 'interest.group@example.com',
  googleDrive: 'https://drive.google.com/interest-group',
  projectsCollection: {
    items: [
      {
        sys: {
          id: 'project-1',
        },
        title: 'A project',
        status: 'Active',
      },
    ],
  },
  tagsCollection: {
    items: [
      {
        sys: {
          id: 'tag-1',
        },
        name: 'Genetics',
      },
    ],
  },
  ...props,
});

const getContentfulGraphqlProjectMember = (
  userId: string,
  onboarded = true,
) => ({ user: { sys: { id: userId }, onboarded } });

export const getContentfulGraphqlProjectMembersCollection = () => ({
  items: [
    getContentfulGraphqlProjectMember('user-1'),
    getContentfulGraphqlProjectMember('user-2'),
    getContentfulGraphqlProjectMember('user-3'),
  ],
});

export const getContentfulGraphqlInterestGroupProjectsMembersResponse =
  (): gp2Contentful.FetchInterestGroupProjectsMembersQuery => ({
    interestGroups: {
      projectsCollection: {
        items: [
          {
            sys: { id: 'project-1' },
            membersCollection: getContentfulGraphqlProjectMembersCollection(),
          },
        ],
      },
    },
  });

export const getContentfulGraphqlInterestGroupsResponse =
  (): gp2Contentful.FetchInterestGroupsQuery => ({
    interestGroupsCollection: {
      total: 1,
      items: [getContentfulGraphqlInterestGroup()],
    },
  });

export const getInterestGroupDataObject =
  (): gp2Model.InterestGroupDataObject => ({
    id: 'interest-group-1',
    title: 'An interest group',
    shortDescription: 'Short description',
    active: true,
    description: '<p>longer description</p>',
    calendar: {
      id: 'calendar-1',
      name: 'Interest group calendar',
      googleCalendarId: 'interest-group@group.calendar.google.com',
    },
    leaders: [
      {
        userId: 'user-1',
        firstName: 'Tony',
        lastName: 'Stark',
        displayName: 'Tony (Iron Man) Stark',
        avatarUrl: 'https://images.ctfassets.net/tony-stark.png',
        role: 'Chair',
        inactiveSinceDate: undefined,
      },
      {
        userId: 'user-2',
        firstName: 'Peter',
        lastName: 'Parker',
        displayName: 'Peter Parker',
        avatarUrl: undefined,
        role: 'Project Manager',
        inactiveSinceDate: '2026-03-01T10:00:00.000Z',
      },
    ],
    contactEmail: 'interest.group@example.com',
    googleDrive: 'https://drive.google.com/interest-group',
    projects: [
      {
        id: 'project-1',
        title: 'A project',
        status: 'Active',
        membersCount: 3,
      },
    ],
    tags: [
      {
        id: 'tag-1',
        name: 'Genetics',
      },
    ],
    addedDate: '2026-01-01T10:00:00.000Z',
    publishDate: '2026-02-01T10:00:00.000Z',
    systemPublishedVersion: 3,
  });

export const getInterestGroupListItemDataObject =
  (): gp2Model.InterestGroupDataObject => {
    const interestGroup = getInterestGroupDataObject();
    return {
      ...interestGroup,
      projects: interestGroup.projects.map(
        ({ membersCount: _membersCount, ...project }) => project,
      ),
    };
  };

export const getListInterestGroupDataObject =
  (): gp2Model.ListInterestGroupDataObject => ({
    total: 1,
    items: [getInterestGroupListItemDataObject()],
  });

export const getInterestGroupResponse = (): gp2Model.InterestGroupResponse =>
  getInterestGroupDataObject();

export const getListInterestGroupResponse =
  (): gp2Model.ListInterestGroupResponse => ({
    total: 1,
    items: [getInterestGroupListItemDataObject()],
  });

export const getPublicInterestGroupResponse =
  (): gp2Model.PublicInterestGroupResponse => {
    const { googleDrive, calendar, ...interestGroup } =
      getInterestGroupResponse();

    return {
      ...interestGroup,
      calendar: calendar && { id: calendar.id, name: calendar.name },
      projects: interestGroup.projects.map(({ id, title }) => ({ id, title })),
      lastModifiedDate: interestGroup.publishDate,
    };
  };

export const getListPublicInterestGroupResponse =
  (): gp2Model.ListPublicInterestGroupResponse => ({
    total: 1,
    items: [getPublicInterestGroupResponse()],
  });

const getWebhookPayload = <T extends 'interestGroup' | 'interestGroupLeader'>(
  id: string,
  contentType: T,
): WebhookDetail<ContentfulWebhookPayload<T>> => ({
  resourceId: id,
  metadata: {
    tags: [],
  },
  sys: {
    type: 'Entry',
    id,
    space: {
      sys: {
        type: 'Link',
        linkType: 'Space',
        id: '5v6w5j61tndm',
      },
    },
    environment: {
      sys: {
        id: 'an-environment',
        type: 'Link',
        linkType: 'Environment',
      },
    },
    contentType: {
      sys: {
        type: 'Link',
        linkType: 'ContentType',
        id: contentType,
      },
    },
    createdBy: {
      sys: {
        type: 'Link',
        linkType: 'User',
        id: '3ZHvngTJ24kxZUAPDJ8J1z',
      },
    },
    updatedBy: {
      sys: {
        type: 'Link',
        linkType: 'User',
        id: '3ZHvngTJ24kxZUAPDJ8J1z',
      },
    },
    revision: 1,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  },
  fields: {},
});

export const getInterestGroupEvent = (
  id: string,
  eventType: gp2Model.InterestGroupEvent,
): EventBridgeEvent<
  gp2Model.InterestGroupEvent,
  WebhookDetail<ContentfulWebhookPayload<'interestGroup'>>
> =>
  createEventBridgeEventMock(
    getWebhookPayload(id, 'interestGroup'),
    eventType,
    id,
  );

export const getInterestGroupLeaderEvent = (
  id: string,
  eventType: gp2Model.InterestGroupLeaderEvent,
): EventBridgeEvent<
  gp2Model.InterestGroupLeaderEvent,
  WebhookDetail<ContentfulWebhookPayload<'interestGroupLeader'>>
> =>
  createEventBridgeEventMock(
    getWebhookPayload(id, 'interestGroupLeader'),
    eventType,
    id,
  );
