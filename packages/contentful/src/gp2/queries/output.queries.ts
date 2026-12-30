/* istanbul ignore file */

import { gql } from 'graphql-tag';

export const relatedOutputQueryFragment = gql`
  fragment RelatedOutputData on Outputs {
    sys {
      id
    }
    title
    documentType
    type
    relatedEntitiesCollection(limit: 3) {
      items {
        __typename
        ... on WorkingGroups {
          sys {
            id
          }
          title
        }
        ... on Projects {
          sys {
            id
          }
          title
        }
      }
    }
  }
`;

export const outputAuthorsQueryFragment = gql`
  fragment OutputAuthorsData on OutputsAuthorsCollection {
    total
    items {
      __typename
      ... on Users {
        sys {
          id
        }
        firstName
        nickname
        lastName
        email
        avatar {
          url
        }
        onboarded
        alumniSinceDate
      }
      ... on ExternalUsers {
        sys {
          id
        }
        name
      }
    }
  }
`;

export const outputRelatedEventsQueryFragment = gql`
  fragment OutputRelatedEventsData on OutputsRelatedEventsCollection {
    total
    items {
      sys {
        id
      }
      title
      endDate
    }
  }
`;

export const outputsContentQueryFragment = gql`
  fragment OutputsContentData on Outputs {
    sys {
      id
      firstPublishedAt
      publishedAt
      publishedVersion
    }
    title
    documentType
    type
    subtype
    description
    shortDescription
    gp2Supported
    sharingStatus
    link
    addedDate
    publishDate
    lastUpdatedPartial
    authorsCollection(limit: 50) {
      ...OutputAuthorsData
    }
    tagsCollection(limit: 10) {
      total
      items {
        sys {
          id
        }
        name
      }
    }
    relatedOutputsCollection(limit: 10) {
      total
      items {
        ...RelatedOutputData
      }
    }
    linkedFrom {
      outputsCollection(limit: 50, order: [addedDate_ASC]) {
        total
        items {
          ...RelatedOutputData
        }
      }
    }
    relatedEventsCollection(limit: 10) {
      ...OutputRelatedEventsData
    }
    doi
    rrid
    accessionNumber
    relatedEntitiesCollection {
      total
      items {
        __typename
        ... on Projects {
          sys {
            id
          }
          title
        }
        ... on WorkingGroups {
          sys {
            id
          }
          title
        }
      }
    }
    contributingCohortsCollection(limit: 10) {
      total
      items {
        sys {
          id
        }
        name
        studyLink
      }
    }
    versionsCollection {
      total
      items {
        sys {
          id
        }
        title
        documentType
        type
        addedDate
        link
        rrid
        accessionNumber
        doi
      }
    }
  }
  ${relatedOutputQueryFragment}
  ${outputAuthorsQueryFragment}
  ${outputRelatedEventsQueryFragment}
`;

export const FETCH_OUTPUT_BY_ID = gql`
  query FetchOutputById($id: String!) {
    outputs(id: $id) {
      ...OutputsContentData
    }
  }
  ${outputsContentQueryFragment}
`;

export const FETCH_OUTPUTS = gql`
  query FetchOutputs(
    $limit: Int
    $skip: Int
    $order: [OutputsOrder]
    $where: OutputsFilter
    $preview: Boolean
  ) {
    outputsCollection(
      limit: $limit
      skip: $skip
      order: $order
      where: $where
      preview: $preview
    ) {
      total
      items {
        ...OutputsContentData
      }
    }
  }
  ${outputsContentQueryFragment}
`;
export const FETCH_OUTPUTS_BY_WORKING_GROUP_ID = gql`
  query FetchOutputsByWorkingGroupId($id: String!, $limit: Int, $skip: Int) {
    workingGroups(id: $id) {
      sys {
        id
      }
      linkedFrom {
        outputsCollection(limit: $limit, skip: $skip) {
          total
          items {
            ...OutputsContentData
          }
        }
      }
    }
  }
  ${outputsContentQueryFragment}
`;

export const FETCH_OUTPUTS_BY_USER_ID = gql`
  query FetchOutputsByUserId($id: String!, $limit: Int, $skip: Int) {
    users(id: $id) {
      sys {
        id
      }
      linkedFrom {
        outputsCollection(limit: $limit, skip: $skip) {
          total
          items {
            ...OutputsContentData
          }
        }
      }
    }
  }
  ${outputsContentQueryFragment}
`;

export const FETCH_OUTPUTS_BY_EXTERNAL_USER_ID = gql`
  query FetchOutputsByExternalUserId($id: String!, $limit: Int, $skip: Int) {
    externalUsers(id: $id) {
      sys {
        id
      }
      linkedFrom {
        outputsCollection(limit: $limit, skip: $skip) {
          total
          items {
            ...OutputsContentData
          }
        }
      }
    }
  }
  ${outputsContentQueryFragment}
`;

export const FETCH_OUTPUTS_BY_PROJECT_ID = gql`
  query FetchOutputsByProjectId($id: String!, $limit: Int, $skip: Int) {
    projects(id: $id) {
      sys {
        id
      }
      linkedFrom {
        outputsCollection(limit: $limit, skip: $skip) {
          total
          items {
            ...OutputsContentData
          }
        }
      }
    }
  }
  ${outputsContentQueryFragment}
`;

export const FETCH_OUTPUTS_BY_EVENT_ID = gql`
  query FetchOutputsByEventId($id: String!, $limit: Int, $skip: Int) {
    events(id: $id) {
      sys {
        id
      }
      linkedFrom {
        outputsCollection(limit: $limit, skip: $skip) {
          total
          items {
            ...OutputsContentData
          }
        }
      }
    }
  }
  ${outputsContentQueryFragment}
`;

export const FETCH_OUTPUT_AUTHORS = gql`
  query FetchOutputAuthors($id: String!, $limit: Int, $skip: Int) {
    outputs(id: $id) {
      authorsCollection(limit: $limit, skip: $skip) {
        ...OutputAuthorsData
      }
    }
  }
  ${outputAuthorsQueryFragment}
`;

export const FETCH_OUTPUT_RELATED_OUTPUTS = gql`
  query FetchOutputRelatedOutputs($id: String!, $limit: Int, $skip: Int) {
    outputs(id: $id) {
      relatedOutputsCollection(limit: $limit, skip: $skip) {
        total
        items {
          ...RelatedOutputData
        }
      }
    }
  }
  ${relatedOutputQueryFragment}
`;

export const FETCH_OUTPUT_LINKED_FROM_OUTPUTS = gql`
  query FetchOutputLinkedFromOutputs($id: String!, $limit: Int, $skip: Int) {
    outputs(id: $id) {
      linkedFrom {
        outputsCollection(limit: $limit, skip: $skip, order: [addedDate_ASC]) {
          total
          items {
            ...RelatedOutputData
          }
        }
      }
    }
  }
  ${relatedOutputQueryFragment}
`;

export const FETCH_OUTPUT_RELATED_EVENTS = gql`
  query FetchOutputRelatedEvents($id: String!, $limit: Int, $skip: Int) {
    outputs(id: $id) {
      relatedEventsCollection(limit: $limit, skip: $skip) {
        ...OutputRelatedEventsData
      }
    }
  }
  ${outputRelatedEventsQueryFragment}
`;
