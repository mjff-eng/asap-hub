import { InterestGroupLeadersCard } from '@asap-hub/gp2-components';
import { createLeaders } from './interest-group-detail';

export default {
  title: 'GP2 / Organisms / Interest Group / Leaders Card',
  component: InterestGroupLeadersCard,
};

export const Normal = () => (
  <InterestGroupLeadersCard
    active
    leaders={[
      ...createLeaders(4),
      ...createLeaders(1, { inactiveSinceDate: '2026-01-01T00:00:00.000Z' }),
    ]}
  />
);
export const ManyLeaders = () => (
  <InterestGroupLeadersCard active leaders={createLeaders(12)} />
);
export const InactiveGroup = () => (
  <InterestGroupLeadersCard active={false} leaders={createLeaders(4)} />
);
export const Empty = () => <InterestGroupLeadersCard active leaders={[]} />;
