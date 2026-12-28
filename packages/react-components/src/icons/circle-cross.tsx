/* istanbul ignore file */

import { FC } from 'react';
import { remUnit } from '../pixels';

const VIEW_BOX_SIZE = 24;
const RENDERED_STROKE_PX = 1.5;

interface CircleCrossIconProps {
  readonly color?: string;
  readonly size?: number;
}

const CircleCrossIcon: FC<CircleCrossIconProps> = ({
  color = 'currentColor',
  size = VIEW_BOX_SIZE,
}) => (
  <svg
    width={remUnit(size)}
    height={remUnit(size)}
    viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
    fill="none"
    stroke={color}
    strokeWidth={(RENDERED_STROKE_PX * VIEW_BOX_SIZE) / size}
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Cross circle</title>
    <circle cx="12" cy="12" r="10" />
    <path d="M9 9l6 6" />
    <path d="M15 9l-6 6" />
  </svg>
);

export default CircleCrossIcon;
