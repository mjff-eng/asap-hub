import type { EntityEventAction } from '../webhook';

export type CalendarEvent = `Calendars${EntityEventAction}`;
export type EventEvent = `Events${EntityEventAction}`;
export type ExternalUserEvent = `ExternalUsers${EntityEventAction}`;
export type InterestGroupEvent = `InterestGroups${EntityEventAction}`;
export type InterestGroupLeaderEvent =
  `InterestGroupLeaders${EntityEventAction}`;
export type NewsEvent = `News${EntityEventAction}`;
export type OutputEvent = `Outputs${EntityEventAction}`;
export type ProjectEvent = `Projects${EntityEventAction}`;
export type UserEvent = `Users${EntityEventAction}`;
export type WorkingGroupEvent = `WorkingGroups${EntityEventAction}`;

export type WebhookDetailType =
  | CalendarEvent
  | EventEvent
  | ExternalUserEvent
  | InterestGroupEvent
  | InterestGroupLeaderEvent
  | NewsEvent
  | OutputEvent
  | ProjectEvent
  | UserEvent
  | WorkingGroupEvent;
