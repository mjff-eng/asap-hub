import { layoutWithHeaderStyles, mainStyles } from '../layout';
import { UsersHeader } from '../organisms';

const UsersPage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <article css={layoutWithHeaderStyles}>
    <UsersHeader />
    <main css={mainStyles}>{children}</main>
  </article>
);

export default UsersPage;
