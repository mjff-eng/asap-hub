import { ComponentProps } from 'react';
import { InterestGroupCard } from '@asap-hub/gp2-components';

type InterestGroup = ComponentProps<typeof InterestGroupCard>;

const longDescription =
  'This group brings together researchers and clinicians to discuss open questions, share datasets and methods, and shape proposals for future GP2 projects. Members meet monthly and keep the conversation going between meetings.';

const tags = (...names: string[]) => names.map((name) => ({ id: name, name }));

const leader = (id: string, firstName: string, lastName: string) => ({
  id,
  firstName,
  lastName,
  displayName: `${firstName} ${lastName}`,
});

export const activeGroup: InterestGroup = {
  id: 'monogenic-parkinsons-disease',
  title: 'Monogenic Parkinson’s Disease',
  shortDescription: longDescription,
  active: true,
  tags: tags('LRRK2', 'GBA', 'PRKN', 'SNCA', 'PINK1', 'VPS35'),
  leaders: [leader('u1', 'Ana', 'Souza'), leader('u2', 'Jonas', 'Weber')],
  googleDrive: 'https://drive.google.com',
};

export const shortDescriptionGroup: InterestGroup = {
  id: 'underrepresented-populations',
  title: 'Underrepresented Populations',
  shortDescription: 'Genetic research in underrepresented populations.',
  active: true,
  tags: tags('Diversity', 'Ancestry'),
  leaders: [leader('u3', 'Mei', 'Tanaka')],
};

export const inactiveLeaderGroup: InterestGroup = {
  id: 'data-harmonisation-and-standards',
  title: 'Data Harmonisation and Standards',
  shortDescription: longDescription,
  active: true,
  tags: tags('Standards', 'Metadata', 'Quality control', 'Phenotypes'),
  leaders: [
    leader('u4', 'Liam', 'Okafor'),
    {
      ...leader('u5', 'Sara', 'Lindqvist'),
      inactiveSinceDate: '2026-01-01T00:00:00.000Z',
    },
  ],
  googleDrive: 'https://drive.google.com',
};

export const inactiveGroup: InterestGroup = {
  id: 'polygenic-risk',
  title: 'Polygenic Risk',
  shortDescription: longDescription,
  active: false,
  tags: tags('PRS', 'GWAS'),
  leaders: [],
  googleDrive: 'https://drive.google.com',
};

export const inactiveShortGroup: InterestGroup = {
  id: 'clinical-phenotyping-and-progression',
  title: 'Clinical Phenotyping and Progression',
  shortDescription: 'Harmonised clinical measures for disease progression.',
  active: false,
  tags: [],
  leaders: [leader('u6', 'Omar', 'Haddad')],
};

export const interestGroups: ReadonlyArray<InterestGroup> = [
  activeGroup,
  shortDescriptionGroup,
  inactiveLeaderGroup,
  inactiveGroup,
  inactiveShortGroup,
];
