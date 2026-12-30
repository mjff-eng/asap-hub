import { NotFoundError } from '@asap-hub/errors';
import { gp2 as gp2Model } from '@asap-hub/model';
import { indexUserWorkingGroupHandler } from '../../../src/handlers/user/algolia-index-working-group-handler';
import { getListUsersResponse } from '../../fixtures/user.fixtures';
import {
  createWorkingGroupMembersResponse,
  getWorkingGroupEvent,
  getWorkingGroupResponse,
} from '../../fixtures/working-group.fixtures';
import { getAlgoliaSearchClientMock } from '../../mocks/algolia-client.mock';
import { userControllerMock } from '../../mocks/user.controller.mock';
import { workingGroupControllerMock } from '../../mocks/working-group.controller.mock';
import { createAlgoliaResponse } from '../../utils/algolia';

jest.mock('../../../src/utils/logger');

const workingGroupId = '7';
const algoliaClientMock = getAlgoliaSearchClientMock();
const workingGroupEvents: gp2Model.WorkingGroupEvent[] = [
  'WorkingGroupsPublished',
  'WorkingGroupsUnpublished',
];
const emptySearchResponse = () => createAlgoliaResponse<'user'>([]);

describe('Index Users on Working Group event handler', () => {
  const handleEvent = indexUserWorkingGroupHandler(
    workingGroupControllerMock,
    userControllerMock,
    algoliaClientMock,
  );
  beforeEach(jest.resetAllMocks);

  it.each(workingGroupEvents)(
    'fetches the working group of a %s event and reindexes its members',
    async (eventType) => {
      const [member] = createWorkingGroupMembersResponse(1);
      workingGroupControllerMock.fetchById.mockResolvedValueOnce(
        getWorkingGroupResponse({ members: [member!] }),
      );
      algoliaClientMock.search.mockResolvedValueOnce(emptySearchResponse());
      userControllerMock.fetch.mockResolvedValueOnce(getListUsersResponse());

      await handleEvent(getWorkingGroupEvent(workingGroupId, eventType));

      expect(workingGroupControllerMock.fetchById).toHaveBeenCalledWith(
        workingGroupId,
      );
      expect(userControllerMock.fetch).toHaveBeenCalledWith(
        expect.objectContaining({ filter: { userIds: [member!.userId] } }),
      );
    },
  );

  it('resolves when the working group no longer exists', async () => {
    workingGroupControllerMock.fetchById.mockRejectedValueOnce(
      new NotFoundError(),
    );
    algoliaClientMock.search.mockResolvedValueOnce(emptySearchResponse());

    await expect(
      handleEvent(
        getWorkingGroupEvent(workingGroupId, 'WorkingGroupsUnpublished'),
      ),
    ).resolves.toBeUndefined();
    expect(userControllerMock.fetch).not.toHaveBeenCalled();
  });
});
