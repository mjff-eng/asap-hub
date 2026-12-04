import { css } from '@emotion/react';
import React from 'react';

import { Pill } from '../atoms';
import { rem } from '../pixels';

const listStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(12),

  listStyle: 'none',
  margin: 0,
  padding: 0,

  textTransform: 'capitalize',
});

interface PillListProps {
  readonly pills: ReadonlyArray<string>;
  small?: boolean;
}
const PillList: React.FC<PillListProps> = ({ pills, small = true }) => (
  <ul css={listStyles}>
    {pills.map((pill, i) => (
      <li key={`pill-${i}`}>
        <Pill small={small} noMargin>
          {pill}
        </Pill>
      </li>
    ))}
  </ul>
);

export default PillList;
