/* istanbul ignore file */
import { FC } from 'react';

interface UserIconProps {
  readonly color?: string;
}

const UserIcon: FC<UserIconProps> = ({ color = '#00202C' }) => (
  <svg
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    fill={color}
    width="1.5rem"
    height="1.5rem"
  >
    <title>People</title>
    <path
      fillRule="evenodd"
      d="M12.05 6.35a2.55 2.55 0 1 0 0 5.1 2.55 2.55 0 0 0 0-5.1ZM8.2 8.9a3.85 3.85 0 1 1 7.7 0 3.85 3.85 0 0 1-7.7 0Zm-.05 5.85c-.641 0-1.15.509-1.15 1.15v2.4a.65.65 0 1 1-1.3 0v-2.4a2.443 2.443 0 0 1 2.45-2.45h7.7a2.443 2.443 0 0 1 2.45 2.45v2.4a.65.65 0 0 1-1.3 0v-2.4c0-.641-.509-1.15-1.15-1.15h-7.7Z"
      clipRule="evenodd"
      stroke="none"
    />
  </svg>
);

export default UserIcon;
