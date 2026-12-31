import { AlgoliaClient } from '@asap-hub/algolia';
import { createSentryHeaders, GetListOptions } from '@asap-hub/frontend-utils';
import { gp2 } from '@asap-hub/model';
import { API_BASE_URL } from '../config';

export const getInterestGroup = async (
  id: string,
  authorization: string,
): Promise<gp2.InterestGroupResponse | undefined> => {
  const resp = await fetch(`${API_BASE_URL}/interest-group/${id}`, {
    headers: { authorization, ...createSentryHeaders() },
  });
  if (!resp.ok) {
    if (resp.status === 404) {
      return undefined;
    }
    throw new Error(
      `Failed to fetch interest group with id ${id}. Expected status 2xx or 404. Received status ${`${resp.status} ${resp.statusText}`.trim()}.`,
    );
  }
  return resp.json();
};

// Interest groups are indexed with an `active` boolean instead of a status.
const getStatusFilter = (filters: Set<string>): string | undefined => {
  const statusFilters = gp2.interestGroupStatus
    .filter((status) => filters.has(status))
    .map((status) => `active:${status === 'Active'}`);

  return statusFilters.length ? `(${statusFilters.join(' OR ')})` : undefined;
};

export const getInterestGroups = async (
  client: AlgoliaClient<'gp2'>,
  options: GetListOptions,
) =>
  client
    .search(['interest-group'], options.searchQuery, {
      page: options.currentPage ?? 0,
      hitsPerPage: options.pageSize ?? 10,
      filters: getStatusFilter(options.filters),
    })
    .catch((error: Error) => {
      throw new Error(`Could not search: ${error.message}`);
    });
