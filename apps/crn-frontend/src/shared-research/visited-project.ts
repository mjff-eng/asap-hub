import { isProjectType, ProjectType } from '@asap-hub/model';
import { useEffect } from 'react';

export type VisitedProject = {
  id: string;
  title: string;
  projectType: ProjectType;
  teamId?: string;
};

const storageKey = 'lastVisitedResearchOutputProject';

const withStorage = <T>(use: (storage: Storage) => T) => {
  try {
    return use(sessionStorage);
  } catch {
    return undefined;
  }
};

const isVisitedProject = (value: unknown): value is VisitedProject =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  typeof value.id === 'string' &&
  'title' in value &&
  typeof value.title === 'string' &&
  'projectType' in value &&
  isProjectType(value.projectType) &&
  (!('teamId' in value) || typeof value.teamId === 'string');

export const useRememberVisitedProject = (project?: VisitedProject) => {
  const stored = project && JSON.stringify(project);
  useEffect(() => {
    withStorage((storage) =>
      stored
        ? storage.setItem(storageKey, stored)
        : storage.removeItem(storageKey),
    );
  }, [stored]);
};

export const getLastVisitedProject = () =>
  withStorage((storage) => {
    const stored: unknown = JSON.parse(storage.getItem(storageKey) ?? 'null');
    return isVisitedProject(stored) ? stored : undefined;
  });
