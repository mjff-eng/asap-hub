import { gp2 as gp2Contentful } from '@asap-hub/contentful';
import { gp2 as gp2Model } from '@asap-hub/model';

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

export const getListInterestGroupDataObject =
  (): gp2Model.ListInterestGroupDataObject => ({
    total: 1,
    items: [getInterestGroupDataObject()],
  });

export const getInterestGroupResponse = (): gp2Model.InterestGroupResponse =>
  getInterestGroupDataObject();

export const getListInterestGroupResponse =
  (): gp2Model.ListInterestGroupResponse => ({
    total: 1,
    items: [getInterestGroupResponse()],
  });

export const getPublicInterestGroupResponse =
  (): gp2Model.PublicInterestGroupResponse => {
    const { googleDrive, ...interestGroup } = getInterestGroupResponse();

    return {
      ...interestGroup,
      lastModifiedDate: interestGroup.publishDate,
    };
  };

export const getListPublicInterestGroupResponse =
  (): gp2Model.ListPublicInterestGroupResponse => ({
    total: 1,
    items: [getPublicInterestGroupResponse()],
  });
