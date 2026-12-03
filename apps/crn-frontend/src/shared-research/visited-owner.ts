import { useEffect } from 'react';

// Drafts are only listed on project and working group pages, so the last one
// visited in this tab is the one a draft was opened from.
const storageKey = 'lastVisitedResearchOutputOwnerId';

export const useRememberVisitedOwner = (ownerId: string) => {
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, ownerId);
    } catch {
      // storage may be unavailable (e.g. privacy mode); breadcrumbs then use
      // the main owner
    }
  }, [ownerId]);
};

export const getLastVisitedOwnerId = (): string | undefined => {
  try {
    return sessionStorage.getItem(storageKey) ?? undefined;
  } catch {
    return undefined;
  }
};
