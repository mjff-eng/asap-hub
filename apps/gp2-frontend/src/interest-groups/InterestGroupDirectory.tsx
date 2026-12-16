import { InterestGroupsBody } from '@asap-hub/gp2-components';
import { FC } from 'react';
import { usePagination, usePaginationParams } from '../hooks/pagination';
import { useInterestGroups } from './state';
import { toInterestGroupCardProps } from './utils';

const InterestGroupDirectory: FC<Record<string, never>> = () => {
  const { currentPage, pageSize } = usePaginationParams();
  const { total, items } = useInterestGroups({
    searchQuery: '',
    filters: new Set(),
    currentPage,
    pageSize,
  });
  const { numberOfPages, renderPageHref } = usePagination(total, pageSize);

  return (
    <InterestGroupsBody
      interestGroups={items.map(toInterestGroupCardProps)}
      numberOfItems={total}
      numberOfPages={numberOfPages}
      currentPageIndex={currentPage}
      renderPageHref={renderPageHref}
    />
  );
};

export default InterestGroupDirectory;
