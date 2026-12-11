import { pageSectionGap } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import InterestGroupCard, { InterestGroupCardProps } from './InterestGroupCard';

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: pageSectionGap,
});

type InterestGroupListProps = {
  readonly interestGroups: ReadonlyArray<InterestGroupCardProps>;
};

const InterestGroupList: React.FC<InterestGroupListProps> = ({
  interestGroups,
}) => (
  <div css={listStyles}>
    {interestGroups.map((interestGroup) => (
      <InterestGroupCard key={interestGroup.id} {...interestGroup} />
    ))}
  </div>
);

export default InterestGroupList;
