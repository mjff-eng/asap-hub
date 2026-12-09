import { pixels } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import InterestGroupCard, { InterestGroupCardProps } from './InterestGroupCard';

const { rem } = pixels;

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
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
