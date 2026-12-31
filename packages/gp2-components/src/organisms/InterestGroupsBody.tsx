import { ResultList } from '@asap-hub/react-components';
import { ComponentProps } from 'react';
import { noInterestGroupsIcon } from '../icons';
import { EmptyState } from '../molecules';
import InterestGroupList from './InterestGroupList';

export type InterestGroupsBodyProps = ComponentProps<typeof InterestGroupList> &
  Omit<ComponentProps<typeof ResultList>, 'children' | 'noResultsComponent'> & {
    readonly hasSearchOrFilters?: boolean;
  };

const InterestGroupsBody: React.FC<InterestGroupsBodyProps> = ({
  interestGroups,
  hasSearchOrFilters = false,
  ...resultListProps
}) => (
  <ResultList
    {...resultListProps}
    noResultsComponent={
      hasSearchOrFilters ? (
        <>
          <strong>0 results found</strong>
          <EmptyState
            icon={noInterestGroupsIcon}
            title="No results found"
            description="Please double-check your search for any typos or try a different search term."
            paddingTop={32}
          />
        </>
      ) : (
        <EmptyState
          icon={noInterestGroupsIcon}
          title="No interest groups available."
          description="When an admin creates an interest group, it will be listed here."
          paddingTop={0}
        />
      )
    }
  >
    <InterestGroupList interestGroups={interestGroups} />
  </ResultList>
);

export default InterestGroupsBody;
