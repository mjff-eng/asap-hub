import { renderHook } from '@testing-library/react';

import {
  getLastVisitedProject,
  useRememberVisitedProject,
  VisitedProject,
} from '../visited-owner';

const discoveryProject: VisitedProject = {
  id: 'discovery-project-id',
  title: 'Discovery project',
  projectType: 'Discovery Project',
  teamId: 'funded-team-id',
};

afterEach(() => {
  sessionStorage.clear();
  jest.restoreAllMocks();
});

it('has no project before a project page is visited', () => {
  expect(getLastVisitedProject()).toBeUndefined();
});

it('returns the last project remembered in this tab', () => {
  const { rerender } = renderHook(
    ({ project }) => useRememberVisitedProject(project),
    { initialProps: { project: discoveryProject } },
  );
  expect(getLastVisitedProject()).toEqual(discoveryProject);

  const traineeProject: VisitedProject = {
    id: 'trainee-project-id',
    title: 'Trainee project',
    projectType: 'Trainee Project',
  };
  rerender({ project: traineeProject });
  expect(getLastVisitedProject()).toEqual(traineeProject);
});

it('forgets the project when a page without one is visited', () => {
  const { rerender } = renderHook<void, { project?: VisitedProject }>(
    ({ project }) => useRememberVisitedProject(project),
    { initialProps: { project: discoveryProject } },
  );

  rerender({ project: undefined });

  expect(getLastVisitedProject()).toBeUndefined();
});

it.each`
  description                   | stored
  ${'is not JSON'}              | ${'not json'}
  ${'has an unknown type'}      | ${JSON.stringify({ ...discoveryProject, projectType: 'Unknown' })}
  ${'has no title'}             | ${JSON.stringify({ id: 'id', projectType: 'Discovery Project' })}
  ${'is not an object'}         | ${JSON.stringify('discovery-project-id')}
`('ignores a stored value that $description', ({ stored }) => {
  sessionStorage.setItem('lastVisitedResearchOutputProject', stored);
  expect(getLastVisitedProject()).toBeUndefined();
});

it('keeps a team id only when it is a string', () => {
  sessionStorage.setItem(
    'lastVisitedResearchOutputProject',
    JSON.stringify({ ...discoveryProject, teamId: 42 }),
  );
  expect(getLastVisitedProject()).toEqual({
    ...discoveryProject,
    teamId: undefined,
  });
});

it('does not break the page when storage is unavailable', () => {
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('SecurityError');
  });
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('SecurityError');
  });

  expect(() =>
    renderHook(() => useRememberVisitedProject(discoveryProject)),
  ).not.toThrow();
  expect(getLastVisitedProject()).toBeUndefined();
});
