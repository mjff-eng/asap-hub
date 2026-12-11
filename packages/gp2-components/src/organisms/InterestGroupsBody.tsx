import { ResultList } from '@asap-hub/react-components';
import { ComponentProps } from 'react';
import { noInterestGroupsIcon } from '../icons';
import { EmptyState } from '../molecules';
import InterestGroupList from './InterestGroupList';

export type InterestGroupsBodyProps = ComponentProps<typeof InterestGroupList> &
  Omit<ComponentProps<typeof ResultList>, 'children' | 'noResultsComponent'>;

const InterestGroupsBody: React.FC<InterestGroupsBodyProps> = ({
  interestGroups,
  ...resultListProps
}) => (
  <ResultList
    {...resultListProps}
    noResultsComponent={
      <EmptyState
        icon={noInterestGroupsIcon}
        title="No interest groups available."
        description="When an admin creates an interest group, it will be listed here."
        paddingTop={0}
      />
    }
  >
    <InterestGroupList interestGroups={interestGroups} />
  </ResultList>
);

export default InterestGroupsBody;
