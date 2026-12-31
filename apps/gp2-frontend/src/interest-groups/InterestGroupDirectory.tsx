import { InterestGroupsBody } from '@asap-hub/gp2-components';
import { GetListOptions } from '@asap-hub/frontend-utils';
import { gp2 } from '@asap-hub/model';
import { SearchAndFilter } from '@asap-hub/react-components';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { FC, useState } from 'react';
import Frame from '../Frame';
import { usePagination, usePaginationParams } from '../hooks/pagination';
import { useSearch } from '../hooks/search';
import { useInterestGroups } from './state';
import { toInterestGroupCardProps } from './utils';

const statusFilters = [
  { title: 'STATUS' },
  ...gp2.interestGroupStatus.map((value) => ({ label: value, value })),
];

type InterestGroupListProps = Pick<GetListOptions, 'searchQuery' | 'filters'>;

const InterestGroupList: FC<InterestGroupListProps> = ({
  searchQuery,
  filters,
}) => {
  const { currentPage, pageSize } = usePaginationParams();
  const { total, items } = useInterestGroups({
    searchQuery,
    filters,
    currentPage,
    pageSize,
  });
  const { numberOfPages, renderPageHref } = usePagination(total, pageSize);

  return (
    <InterestGroupsBody
      interestGroups={items.map(toInterestGroupCardProps)}
      hasSearchOrFilters={!!searchQuery || filters.size > 0}
      numberOfItems={total}
      numberOfPages={numberOfPages}
      currentPageIndex={currentPage}
      renderPageHref={renderPageHref}
    />
  );
};

const InterestGroupDirectory: FC<Record<string, never>> = () => {
  const {
    searchQuery,
    debouncedSearchQuery,
    setSearchQuery,
    filters,
    toggleFilter,
  } = useSearch();
  const { currentPage } = usePaginationParams();
  const filterSet = new Set<string>(filters.filter);

  // A suspense query rethrows its cached error on mount until the errors are
  // reset, so without this a search that failed once never runs again. It
  // runs during render because the list mounts before any effect would.
  const { reset } = useQueryErrorResetBoundary();
  const listKey = JSON.stringify([
    debouncedSearchQuery,
    [...filterSet],
    currentPage,
  ]);
  const [lastListKey, setLastListKey] = useState(listKey);
  if (listKey !== lastListKey) {
    setLastListKey(listKey);
    reset();
  }

  return (
    <>
      <SearchAndFilter
        searchQuery={searchQuery}
        onChangeSearch={setSearchQuery}
        searchPlaceholder="Enter name or keyword..."
        filterOptions={statusFilters}
        filters={filterSet}
        onChangeFilter={(filter: string) => toggleFilter(filter, 'filter')}
        filterButtonText="Filter"
      />
      <Frame key={listKey} title={null}>
        <InterestGroupList
          searchQuery={debouncedSearchQuery}
          filters={filterSet}
        />
      </Frame>
    </>
  );
};

export default InterestGroupDirectory;
