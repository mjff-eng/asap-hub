/* istanbul ignore file */

import { gql } from 'graphql-tag';

export const interestGroupsContentQueryFragment = gql`
  fragment InterestGroupsContentData on InterestGroups {
    sys {
      id
      firstPublishedAt
      publishedAt
      publishedVersion
    }
    title
    shortDescription
    active
    description {
      json
      links {
        entries {
          inline {
            sys {
              id
            }
            __typename
            ... on Media {
              url
            }
          }
        }
        assets {
          block {
            sys {
              id
            }
            url
            description
            contentType
            width
            height
          }
        }
      }
    }
    calendar {
      sys {
        id
      }
      name
      googleCalendarId
    }
    leadersCollection(limit: 20) {
      items {
        sys {
          id
        }
        role
        inactiveSinceDate
        user {
          sys {
            id
          }
          firstName
          nickname
          lastName
          avatar {
            url
          }
        }
      }
    }
    contactEmail
    googleDrive
    projectsCollection(limit: 20) {
      items {
        sys {
          id
        }
        title
        status
      }
    }
    tagsCollection(limit: 20) {
      items {
        sys {
          id
        }
        name
      }
    }
  }
`;

export const FETCH_INTEREST_GROUPS = gql`
  query FetchInterestGroups(
    $limit: Int
    $skip: Int
    $order: [InterestGroupsOrder]
  ) {
    interestGroupsCollection(limit: $limit, skip: $skip, order: $order) {
      total
      items {
        ...InterestGroupsContentData
      }
    }
  }
  ${interestGroupsContentQueryFragment}
`;

export const FETCH_INTEREST_GROUP_BY_ID = gql`
  query FetchInterestGroupById($id: String!) {
    interestGroups(id: $id) {
      ...InterestGroupsContentData
    }
  }
  ${interestGroupsContentQueryFragment}
`;

export const FETCH_INTEREST_GROUP_PROJECTS_MEMBERS = gql`
  query FetchInterestGroupProjectsMembers($id: String!) {
    interestGroups(id: $id) {
      projectsCollection(limit: 20) {
        items {
          sys {
            id
          }
          membersCollection(limit: 100) {
            items {
              user {
                sys {
                  id
                }
                onboarded
              }
            }
          }
        }
      }
    }
  }
`;

export const FETCH_INTEREST_GROUPS_BY_PROJECT = gql`
  query FetchInterestGroupsByProject(
    $limit: Int
    $skip: Int
    $projectId: String!
  ) {
    interestGroupsCollection(
      limit: $limit
      skip: $skip
      order: [sys_publishedAt_DESC]
      where: { projects: { sys: { id: $projectId } } }
    ) {
      total
      items {
        ...InterestGroupsContentData
      }
    }
  }
  ${interestGroupsContentQueryFragment}
`;

export const FETCH_INTEREST_GROUPS_BY_IDS = gql`
  query FetchInterestGroupsByIds($ids: [String]!) {
    interestGroupsCollection(
      limit: 100
      order: [sys_publishedAt_DESC]
      where: { sys: { id_in: $ids } }
    ) {
      total
      items {
        ...InterestGroupsContentData
      }
    }
  }
  ${interestGroupsContentQueryFragment}
`;
