import { LabMembershipEvent } from '@asap-hub/model';
import { createEventBridgeEventMock } from '../helpers/events';

export const getCurrentLabMemberships = <Lab>(labsCollection: {
  items: Array<Lab | null>;
}) => ({
  items: labsCollection.items.map(
    (lab) =>
      lab && {
        startDate: '2020-01-01T00:00:00.000Z',
        endDate: null,
        lab,
      },
  ),
});

export const getLabMembershipEvent = (
  membershipId: string,
  eventType: LabMembershipEvent,
) =>
  createEventBridgeEventMock(
    { resourceId: membershipId },
    eventType,
    membershipId,
  );
