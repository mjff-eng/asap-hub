/* istanbul ignore file */
import { pixels } from '@asap-hub/react-components';
import { FC } from 'react';

const { remUnit } = pixels;

const paths = {
  16: 'M7.52637 5.41797C7.82095 5.17766 8.25567 5.19513 8.53028 5.46973L12.5303 9.46973C12.8232 9.76262 12.8232 10.2374 12.5303 10.5303C12.2374 10.8232 11.7626 10.8232 11.4697 10.5303L8 7.06055L4.53028 10.5303C4.23738 10.8232 3.76262 10.8232 3.46973 10.5303C3.17684 10.2374 3.17684 9.76262 3.46973 9.46973L7.46973 5.46973L7.52637 5.41797Z',
  24: 'M11.5264 8.41796C11.821 8.17765 12.2557 8.19512 12.5303 8.46972L18.5303 14.4697C18.8232 14.7626 18.8232 15.2374 18.5303 15.5303C18.2374 15.8232 17.7626 15.8232 17.4697 15.5303L12 10.0605L6.53028 15.5303C6.23738 15.8232 5.76262 15.8232 5.46973 15.5303C5.17684 15.2374 5.17684 14.7626 5.46973 14.4697L11.4697 8.46972L11.5264 8.41796Z',
};

interface ChevronUpNewIconProps {
  readonly size?: keyof typeof paths;
}

const ChevronUpNewIcon: FC<ChevronUpNewIconProps> = ({ size = 24 }) => (
  <svg
    viewBox={`0 0 ${size} ${size}`}
    width={remUnit(size)}
    height={remUnit(size)}
    fill="#1C1F21"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Chevron Up</title>
    <path d={paths[size]} stroke="none" />
  </svg>
);

export default ChevronUpNewIcon;
