import { layoutWithHeaderStyles, mainStyles } from '../layout';
import InterestGroupsHeader from '../organisms/InterestGroupsHeader';

const InterestGroupsPage: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => (
  <article css={layoutWithHeaderStyles}>
    <InterestGroupsHeader />
    <main css={mainStyles}>{children}</main>
  </article>
);

export default InterestGroupsPage;
