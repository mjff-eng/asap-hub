import { InterestGroupProjectsCard } from '@asap-hub/gp2-components';
import { createProjects } from './interest-group-detail';

export default {
  title: 'GP2 / Organisms / Interest Group / Related Projects Card',
  component: InterestGroupProjectsCard,
};

export const Normal = () => (
  <InterestGroupProjectsCard projects={createProjects(4)} />
);
export const ManyProjects = () => (
  <InterestGroupProjectsCard projects={createProjects(8)} />
);
export const Empty = () => <InterestGroupProjectsCard projects={[]} />;
