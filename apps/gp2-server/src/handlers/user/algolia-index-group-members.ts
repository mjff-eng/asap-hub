import { AlgoliaClient } from '@asap-hub/algolia';
import { NotFoundError } from '@asap-hub/errors';
import { createProcessingFunction } from '@asap-hub/server-common';
import { isBoom } from '@hapi/boom';
import { EventBridgeEvent } from 'aws-lambda';
import UserController from '../../controllers/user.controller';
import logger from '../../utils/logger';

type GroupWithMembers = { members: { userId: string }[] };

const PAGE_SIZE = 10;

const isNotFoundError = (error: unknown) =>
  (isBoom(error) && error.output.statusCode === 404) ||
  error instanceof NotFoundError;

export const indexGroupMembersHandler = <
  EventType extends string,
  Payload extends { resourceId: string },
>(
  groupName: string,
  fetchGroup: (id: string) => Promise<GroupWithMembers>,
  userController: UserController,
  algoliaClient: AlgoliaClient<'gp2'>,
): ((event: EventBridgeEvent<EventType, Payload>) => Promise<void>) => {
  const processingFunction = createProcessingFunction(
    algoliaClient,
    'user',
    logger,
  );

  const fetchCurrentMemberIds = async (groupId: string) => {
    try {
      const { members } = await fetchGroup(groupId);
      return members.map(({ userId }) => userId);
    } catch (error) {
      if (isNotFoundError(error)) {
        // Contentful stops returning a group once it is unpublished or archived, but its previous members still need to be reindexed.
        logger.info(
          `${groupName} ${groupId} not found, reindexing its previous members`,
        );
        return [];
      }
      throw error;
    }
  };

  const searchIndexedMemberIds = async (groupId: string, page: number) => {
    const users = await algoliaClient.search(['user'], groupId, {
      page,
      hitsPerPage: PAGE_SIZE,
    });
    return {
      userIds: users.hits.map(({ id }) => id),
      nbPages: users.nbPages ?? 0,
    };
  };

  const fetchIndexedMemberIds = async (groupId: string) => {
    const { userIds, nbPages } = await searchIndexedMemberIds(groupId, 0);
    for (let page = 1; page < nbPages; page += 1) {
      const nextPage = await searchIndexedMemberIds(groupId, page);
      userIds.push(...nextPage.userIds);
    }
    return userIds;
  };

  const reindexUsers = async (userIds: string[]) => {
    for (let i = 0; i < userIds.length; i += PAGE_SIZE) {
      const users = await userController.fetch({
        take: PAGE_SIZE,
        filter: { userIds: userIds.slice(i, i + PAGE_SIZE) },
      });
      await processingFunction(users);
    }
  };

  return async (event) => {
    logger.debug(`Event ${event['detail-type']}`);

    const groupId = event.detail.resourceId;
    const currentMemberIds = await fetchCurrentMemberIds(groupId);
    const indexedMemberIds = await fetchIndexedMemberIds(groupId);

    await reindexUsers([
      ...new Set([...currentMemberIds, ...indexedMemberIds]),
    ]);
  };
};
