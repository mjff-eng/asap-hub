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

export const FETCH_INTEREST_GROUPS_BY_USER = gql`
  query FetchInterestGroupsByUser($limit: Int, $skip: Int, $userId: String!) {
    interestGroupLeadersCollection(
      limit: $limit
      skip: $skip
      where: { user: { sys: { id: $userId } } }
    ) {
      total
      items {
        linkedFrom {
          interestGroupsCollection(limit: 1) {
            items {
              ...InterestGroupsContentData
            }
          }
        }
      }
    }
  }
  ${interestGroupsContentQueryFragment}
`;

export const FETCH_INTEREST_GROUPS_BY_LEADER = gql`
  query FetchInterestGroupsByLeader(
    $limit: Int
    $skip: Int
    $leaderId: String!
  ) {
    interestGroupLeaders(id: $leaderId) {
      linkedFrom {
        interestGroupsCollection(limit: $limit, skip: $skip) {
          total
          items {
            ...InterestGroupsContentData
          }
        }
      }
    }
  }
  ${interestGroupsContentQueryFragment}
`;
