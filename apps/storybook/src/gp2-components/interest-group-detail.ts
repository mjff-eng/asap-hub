import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { gp2 as gp2Model } from '@asap-hub/model';

const names = [
  ['Ana', 'Souza'],
  ['Jonas', 'Weber'],
  ['Mei', 'Tanaka'],
  ['Liam', 'Okafor'],
  ['Sara', 'Lindqvist'],
  ['Ravi', 'Patel'],
  ['Chloe', 'Martin'],
  ['Tomás', 'Ferreira'],
  ['Amara', 'Diallo'],
  ['Noah', 'Fischer'],
  ['Ines', 'Moreau'],
  ['Kenji', 'Sato'],
];

export const createLeaders = (
  count: number,
  overrides: Partial<gp2Model.InterestGroupLeader> = {},
): gp2Model.InterestGroupLeader[] =>
  Array.from({ length: count }, (_, index) => {
    const [firstName = 'Leader', lastName = `${index}`] =
      names[index % names.length] ?? [];
    return {
      userId: `user-${index}`,
      firstName,
      lastName,
      displayName: `${firstName} ${lastName}`,
      role: index % 3 === 2 ? 'Project Manager' : 'Chair',
      ...overrides,
    };
  });

const statuses: gp2Model.ProjectStatus[] = ['Active', 'Paused', 'Completed'];

export const createProjects = (
  count: number,
): gp2Model.InterestGroupProject[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `project-${index}`,
    title: `Long-read sequencing project ${index + 1}`,
    status: statuses[index % statuses.length] ?? 'Active',
    membersCount: index + 1,
  }));

const description =
  '<p>A space for GP2 members using long-read sequencing to share methods, compare results and discuss challenges in studying structural variants linked to Parkinson’s. The group meets every two months to review new tools and pipelines, present work in progress and agree on shared standards for data quality. Members range from early career researchers running their first analyses to teams with established long-read workflows, and anyone working with or planning to use these technologies is welcome to join.</p><p>Between meetings the group keeps a shared drive with protocols, benchmark datasets and notes from each session.</p>';

export const activeInterestGroup = gp2Fixtures.createInterestGroupResponse({
  id: 'long-read-sequencing',
  title: 'Long-read sequencing interest group',
  description,
  leaders: [
    ...createLeaders(10),
    ...createLeaders(2, { inactiveSinceDate: '2026-01-01T00:00:00.000Z' }).map(
      (leader, index) => ({ ...leader, userId: `past-${index}` }),
    ),
  ],
  projects: createProjects(4),
  tags: ['LRRK2', 'GBA', 'Structural variants', 'Nanopore', 'PacBio'].map(
    (name) => ({ id: name, name }),
  ),
});

export const inactiveInterestGroup: gp2Model.InterestGroupResponse = {
  ...activeInterestGroup,
  active: false,
  description: '<p>A short description of an inactive interest group.</p>',
  leaders: createLeaders(4),
  projects: createProjects(4).map((project) => ({
    ...project,
    status: 'Completed',
  })),
};

export const emptyInterestGroup: gp2Model.InterestGroupResponse = {
  ...activeInterestGroup,
  googleDrive: undefined,
  leaders: [],
  projects: [],
  tags: [],
};
