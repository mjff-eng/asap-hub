import { isProjectType, ProjectType } from '@asap-hub/model';
import { useEffect } from 'react';

// Drafts are only listed on project and working group pages, so the last one
// visited in this tab is the one a draft was opened from. A working group page
// clears it, since a working group draft already goes through its group.
export type VisitedProject = {
  id: string;
  title: string;
  projectType: ProjectType;
  // The funded team a team-based project lists its outputs by
  teamId?: string;
};

const storageKey = 'lastVisitedResearchOutputProject';

export const useRememberVisitedProject = (project?: VisitedProject) => {
  const { id, title, projectType, teamId } = project ?? {};
  useEffect(() => {
    try {
      if (id && title && projectType) {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ id, title, projectType, teamId }),
        );
      } else {
        sessionStorage.removeItem(storageKey);
      }
    } catch {
      // storage may be unavailable (e.g. privacy mode); breadcrumbs then use
      // the main owner
    }
  }, [id, title, projectType, teamId]);
};

export const getLastVisitedProject = (): VisitedProject | undefined => {
  try {
    const stored: unknown = JSON.parse(
      sessionStorage.getItem(storageKey) ?? 'null',
    );
    if (
      stored &&
      typeof stored === 'object' &&
      'id' in stored &&
      typeof stored.id === 'string' &&
      'title' in stored &&
      typeof stored.title === 'string' &&
      'projectType' in stored &&
      isProjectType(stored.projectType)
    ) {
      return {
        id: stored.id,
        title: stored.title,
        projectType: stored.projectType,
        teamId:
          'teamId' in stored && typeof stored.teamId === 'string'
            ? stored.teamId
            : undefined,
      };
    }
  } catch {
    // unavailable storage or a value that isn't ours
  }
  return undefined;
};
