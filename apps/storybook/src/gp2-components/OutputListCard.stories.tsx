import { OutputListCard } from '@asap-hub/gp2-components';
import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { ComponentProps } from 'react';

export default {
  title: 'GP2 / Organisms / Output / List Card',
  component: OutputListCard,
};

type Output = ComponentProps<typeof OutputListCard>;

const owners = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index + 1}`,
    title: `${prefix} ${index + 1}`,
  }));

const author = (id: string, firstName: string, lastName: string) =>
  gp2Fixtures.createUserResponse({
    id,
    firstName,
    lastName,
    displayName: `${firstName} ${lastName}`,
  });

const tags = (...names: string[]) => names.map((name) => ({ id: name, name }));

const base: Output = {
  ...gp2Fixtures.createOutputResponse(),
  title: 'Genetic risk variants in early-onset Parkinson’s disease',
  documentType: 'Article',
  type: 'Research',
  subtype: 'Published',
  link: 'https://example.com/output',
  authors: [author('u1', 'Ana', 'Souza'), author('u2', 'Jonas', 'Weber')],
  projects: [{ id: 'p1', title: 'Monogenic Parkinson’s Cohort' }],
  workingGroups: [{ id: 'wg1', title: 'Data Management and Informatics' }],
  interestGroups: [{ id: 'ig1', title: 'Monogenic Parkinson’s Disease' }],
  tags: tags('LRRK2', 'GBA', 'PRKN'),
  created: '2026-03-02T12:00:00Z',
  addedDate: '2026-03-04T12:00:00Z',
  lastUpdatedPartial: '2026-05-18T12:00:00Z',
};

const minimal: Output = {
  ...base,
  title: 'Training materials for the 2026 cohort',
  documentType: 'Training Materials',
  type: undefined,
  subtype: undefined,
  link: undefined,
  authors: [],
  projects: [],
  workingGroups: [],
  interestGroups: [],
  tags: [],
};

const overflow: Output = {
  ...base,
  authors: [
    author('u1', 'Ana', 'Souza'),
    author('u2', 'Jonas', 'Weber'),
    author('u3', 'Mei', 'Tanaka'),
    author('u4', 'Luca', 'Rossi'),
    author('u5', 'Priya', 'Nair'),
  ],
  projects: owners('Project', 3),
  workingGroups: owners('Working Group', 5),
  interestGroups: owners('Interest Group', 5),
  tags: tags('LRRK2', 'GBA', 'PRKN', 'SNCA', 'PINK1', 'VPS35'),
};

export const Full = () => <OutputListCard {...base} />;
export const Minimal = () => <OutputListCard {...minimal} />;
export const Overflow = () => <OutputListCard {...overflow} />;
