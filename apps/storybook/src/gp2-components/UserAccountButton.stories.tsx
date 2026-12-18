import { UserAccountButton } from '@asap-hub/gp2-components';

export default {
  title: 'GP2 / Molecules / Navigation / User Account Button',
  component: UserAccountButton,
};

export const Normal = () => (
  <UserAccountButton firstName="John" lastName="Doe" onClick={() => {}} />
);
