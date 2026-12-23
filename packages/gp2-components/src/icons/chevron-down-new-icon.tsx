/* istanbul ignore file */
import { pixels } from '@asap-hub/react-components';
import { FC } from 'react';

const { remUnit } = pixels;

const paths = {
  16: 'M11.4697 5.46972C11.7626 5.17683 12.2374 5.17683 12.5303 5.46972C12.8232 5.76262 12.8232 6.23738 12.5303 6.53027L8.53028 10.5303C8.23738 10.8232 7.76262 10.8232 7.46973 10.5303L3.46973 6.53027C3.17684 6.23738 3.17684 5.76262 3.46973 5.46972C3.76262 5.17683 4.23738 5.17683 4.53028 5.46972L8 8.93945L11.4697 5.46972Z',
  24: 'M17.4697 8.46973C17.7626 8.17684 18.2374 8.17684 18.5303 8.46973C18.8232 8.76262 18.8232 9.23738 18.5303 9.53028L12.5303 15.5303C12.2374 15.8232 11.7626 15.8232 11.4697 15.5303L5.46973 9.53028C5.17684 9.23738 5.17684 8.76262 5.46973 8.46973C5.76262 8.17684 6.23738 8.17684 6.53028 8.46973L12 13.9395L17.4697 8.46973Z',
};

interface ChevronDownNewIconProps {
  readonly size?: keyof typeof paths;
}

const ChevronDownNewIcon: FC<ChevronDownNewIconProps> = ({ size = 24 }) => (
  <svg
    viewBox={`0 0 ${size} ${size}`}
    width={remUnit(size)}
    height={remUnit(size)}
    fill="#1C1F21"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Chevron Down</title>
    <path d={paths[size]} stroke="none" />
  </svg>
);

export default ChevronDownNewIcon;
