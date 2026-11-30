import { gp2 as gp2Model } from '@asap-hub/model';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { ComponentProps } from 'react';
import { FiltersModal } from '../organisms';
import FilterPills from '../organisms/FilterPills';
import FilterSearchExport from '../organisms/FilterSearchExport';

type UsersPageListProps = ComponentProps<typeof FilterSearchExport> & {
  displayFilters?: boolean;
  changeLocation: (path: string) => void;
  updateFilters: (
    path: string,
    filter: gp2Model.FetchUsersSearchFilter,
  ) => void;
  children?: React.ReactNode;
} & Pick<
    ComponentProps<typeof FiltersModal>,
    'filters' | 'projects' | 'workingGroups' | 'tags'
  >;

type FiltersType = ComponentProps<typeof FilterPills>['filters'];
type FilterType = keyof FiltersType;

const UsersPageList: React.FC<UsersPageListProps> = ({
  children,
  searchQuery,
  onSearchQueryChange,
  onFiltersClick,
  onExportClick,
  isAdministrator,
  displayFilters = false,
  changeLocation,
  filters,
  updateFilters,
  projects,
  workingGroups,
  tags,
}) => {
  const { users } = gp2Routing;
  const backHref = users({}).$;
  const onBackClick = () => changeLocation(backHref);

  const onRemove = (id: string, filterType: FilterType) => {
    const updatedFilters = {
      ...filters,
      [filterType]: (filters[filterType] || []).filter(
        (filter) => filter !== id,
      ),
    };
    updateFilters(backHref, updatedFilters);
  };

  return (
    <>
      <div>
        <FilterSearchExport
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          onFiltersClick={onFiltersClick}
          onExportClick={onExportClick}
          isAdministrator={isAdministrator}
        />
      </div>
      <FilterPills
        filters={filters}
        workingGroups={workingGroups}
        projects={projects}
        tags={tags}
        onRemove={onRemove}
      />
      <main>{children}</main>
      {displayFilters && (
        <FiltersModal
          onBackClick={onBackClick}
          filters={filters}
          onApplyClick={(filter) => updateFilters(backHref, filter)}
          projects={projects}
          workingGroups={workingGroups}
          tags={tags}
        />
      )}
    </>
  );
};

export default UsersPageList;
