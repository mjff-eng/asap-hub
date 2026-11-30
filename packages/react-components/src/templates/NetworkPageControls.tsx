import {
  TeamRole,
  Role,
  UserMembershipStatus,
  activeUserMembershipStatus,
  inactiveUserMembershipStatus,
  ResearchThemeType,
  ResearchThemeDataObject,
  ResourceTypeDataObject,
} from '@asap-hub/model';
import { ReactNode, useMemo } from 'react';

import { SearchAndFilter } from '../organisms';
import { Option, Title } from '../organisms/CheckboxGroup';
import { pageContentControlsStyles } from '../layout';

export type NetworkPageType =
  | 'users'
  | 'interest-groups'
  | 'discovery-teams'
  | 'resource-teams'
  | 'working-groups';

type FilterOptionsAndPlaceholder = {
  filterOptions: ReadonlyArray<Option<string> | Title>;
  searchPlaceholder: string;
};

export type NetworkPageControlsProps = {
  page: NetworkPageType;
  filters?: Set<string>;
  onChangeFilter?: (filter: string) => void;
  searchQuery: string;
  onChangeSearchQuery?: (newSearchQuery: string) => void;
  showSearch?: boolean;
  pageDescription?: ReactNode;
  researchThemes?: ReadonlyArray<ResearchThemeDataObject>;
  resourceTypes?: ReadonlyArray<ResourceTypeDataObject>;
};

const userFilters: ReadonlyArray<
  Option<TeamRole | Role | UserMembershipStatus> | Title
> = [
  { title: 'TEAM ROLES' },
  { label: 'Lead PI', value: 'Lead PI (Core Leadership)' },
  { label: 'Co-PI', value: 'Co-PI (Core Leadership)' },
  { label: 'Project Manager', value: 'Project Manager' },
  { label: 'Data Manager', value: 'Data Manager' },
  { label: 'Collaborating PI', value: 'Collaborating PI' },
  { label: 'Key Personnel', value: 'Key Personnel' },
  { label: 'ASAP Staff', value: 'ASAP Staff' },
  { label: 'SAB', value: 'Scientific Advisory Board' },
  { title: 'TYPE OF USERS' },
  { label: activeUserMembershipStatus, value: activeUserMembershipStatus },
  { label: inactiveUserMembershipStatus, value: inactiveUserMembershipStatus },
];

const groupFilters: ReadonlyArray<Option<'Active' | 'Inactive'> | Title> = [
  { title: 'INTEREST GROUP STATUS' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const workingGroupFilters: ReadonlyArray<
  Option<'Active' | 'Complete'> | Title
> = [
  { title: 'WORKING GROUP STATUS' },
  { label: 'Active', value: 'Active' },
  { label: 'Complete', value: 'Complete' },
];

const createResearchThemeFilters = (
  researchThemes: ReadonlyArray<ResearchThemeDataObject>,
  researchThemeType: ResearchThemeType,
): ReadonlyArray<Option<string> | Title> => {
  const title: Title = { title: 'RESEARCH THEME' };

  if (!researchThemes || researchThemes.length === 0) {
    return [title];
  }

  return [
    title,
    ...researchThemes
      .filter((theme) => theme.types.includes(researchThemeType))
      .map((theme) => ({
        filterName: 'researchTheme',
        label: theme.name,
        value: theme.name,
      })),
  ];
};

const createResourceTypeFilters = (
  resourceTypes: ReadonlyArray<ResourceTypeDataObject>,
): ReadonlyArray<Option<string> | Title> => {
  const title: Title = { title: 'RESOURCE TYPE' };

  if (!resourceTypes || resourceTypes.length === 0) {
    return [title];
  }

  return [
    title,
    ...resourceTypes.map((type) => ({
      filterName: 'resourceType',
      label: type.name,
      value: type.name,
    })),
  ];
};

const teamFilters: ReadonlyArray<Option<'Active' | 'Inactive'> | Title> = [
  { title: 'TEAM STATUS' },
  { label: 'Active', value: 'Active', filterName: 'status' },
  { label: 'Inactive', value: 'Inactive', filterName: 'status' },
];

const getFilterOptionsAndPlaceholder = (
  page: NetworkPageType,
  researchThemes?: ReadonlyArray<ResearchThemeDataObject>,
  resourceTypes?: ReadonlyArray<ResourceTypeDataObject>,
): FilterOptionsAndPlaceholder => {
  switch (page) {
    case 'users':
      return {
        filterOptions: userFilters,
        searchPlaceholder: 'Enter name, keyword, institution, …',
      };

    case 'interest-groups':
      return {
        filterOptions: groupFilters,
        searchPlaceholder: 'Enter an interest group, keyword, …',
      };

    case 'working-groups':
      return {
        filterOptions: workingGroupFilters,
        searchPlaceholder: 'Enter name, keyword, …',
      };

    case 'resource-teams':
      return {
        filterOptions: [
          ...createResourceTypeFilters(resourceTypes || []),
          ...createResearchThemeFilters(researchThemes || [], 'Resource'),
          ...teamFilters,
        ],
        searchPlaceholder: 'Enter name, keyword, method, …',
      };
    case 'discovery-teams':
      return {
        filterOptions: [
          ...createResearchThemeFilters(researchThemes || [], 'Discovery'),
          ...teamFilters,
        ],
        searchPlaceholder: 'Enter name, keyword, method, …',
      };
    default:
      throw new Error('Invalid page');
  }
};

/**
 * The description of the tab and the search above a network list. Renders
 * nothing when the tab has neither.
 */
const NetworkPageControls: React.FC<NetworkPageControlsProps> = ({
  page,
  searchQuery,
  onChangeSearchQuery,
  filters,
  onChangeFilter,
  showSearch = true,
  pageDescription,
  researchThemes,
  resourceTypes,
}) => {
  const { filterOptions, searchPlaceholder } = useMemo(
    () => getFilterOptionsAndPlaceholder(page, researchThemes, resourceTypes),
    [page, researchThemes, resourceTypes],
  );

  if (!pageDescription && !showSearch) {
    return null;
  }

  return (
    <div css={pageContentControlsStyles}>
      {pageDescription}
      {showSearch && (
        <SearchAndFilter
          onChangeSearch={onChangeSearchQuery}
          searchQuery={searchQuery}
          onChangeFilter={onChangeFilter}
          filters={filters}
          filterOptions={filterOptions}
          searchPlaceholder={searchPlaceholder}
        />
      )}
    </div>
  );
};

export default NetworkPageControls;
