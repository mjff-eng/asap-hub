import { ComponentProps } from 'react';
import { layoutWithHeaderStyles, mainStyles } from '../layout';

import UserDetailHeader from '../organisms/UserDetailHeader';

type UserDetailPageProps = ComponentProps<typeof UserDetailHeader> & {
  children?: React.ReactNode;
};

const UserDetailPage: React.FC<UserDetailPageProps> = ({
  children,
  ...headerProps
}) => (
  <article css={layoutWithHeaderStyles}>
    <UserDetailHeader {...headerProps} />
    <main css={mainStyles}>{children}</main>
  </article>
);

export default UserDetailPage;
