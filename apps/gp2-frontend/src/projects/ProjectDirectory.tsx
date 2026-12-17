import { Frame } from '@asap-hub/frontend-utils';
import { ProjectPageList, ProjectsBody } from '@asap-hub/gp2-components';
import { gp2 } from '@asap-hub/model';
import { FC } from 'react';
import { useSearch } from '../hooks';
import { usePagination, usePaginationParams } from '../hooks/pagination';
import { ProjectListOptions } from './api';
import { useProjects } from './state';

type ProjectListProps = Pick<
  ProjectListOptions,
  'searchQuery' | 'filters' | 'status' | 'type'
> & { hasProjects: boolean };

const ProjectList: FC<ProjectListProps> = ({ hasProjects, ...options }) => {
  const { currentPage, pageSize } = usePaginationParams();
  const { total, items } = useProjects({ ...options, currentPage, pageSize });
  const { numberOfPages, renderPageHref } = usePagination(total, pageSize);

  return (
    <ProjectsBody
      hasProjects={hasProjects}
      numberOfItems={total}
      numberOfPages={numberOfPages}
      currentPageIndex={currentPage}
      renderPageHref={renderPageHref}
      projects={items}
    />
  );
};

const ProjectDirectory: FC<Record<string, never>> = () => {
  const {
    debouncedSearchQuery,
    searchQuery,
    setSearchQuery,
    filters,
    toggleFilter,
  } = useSearch(['status', 'type']);

  const filterList = [filters.status, filters.type]
    .filter((value) => value !== undefined)
    .flat() as string[];

  const filterSet = new Set<string>(filterList);
  const onChangeFilter = (filter: string) => {
    if (gp2.projectStatus.includes(filter as unknown as gp2.ProjectStatus)) {
      toggleFilter(filter, 'status');
    } else {
      toggleFilter(filter, 'type');
    }
  };

  const { currentPage, pageSize } = usePaginationParams();
  const { total } = useProjects({
    searchQuery: '',
    filters: new Set(),
    currentPage,
    pageSize,
  });

  return (
    <ProjectPageList
      searchQuery={searchQuery}
      onChangeSearch={setSearchQuery}
      filters={filterSet}
      onChangeFilter={onChangeFilter}
      hasProjects={!!total}
    >
      <Frame title="Project List">
        <ProjectList
          hasProjects={!!total}
          searchQuery={debouncedSearchQuery}
          filters={filterSet}
          status={filters.status}
          type={filters.type}
        />
      </Frame>
    </ProjectPageList>
  );
};

export default ProjectDirectory;
