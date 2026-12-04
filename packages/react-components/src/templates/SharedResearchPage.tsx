import { pageContentControlsStyles } from '../layout';
import { noop } from '../utils';
import SharedResearchPageHeader from './SharedResearchPageHeader';
import PageConstraints from './PageConstraints';
import ResearchOutputsSearch from './ResearchOutputsSearch';

type SharedResearchPageProps = {
  onChangeSearch?: (newQuery: string) => void;
  searchQuery: string;
  onChangeFilter?: (filters: string) => void;
  filters: Set<string>;
  children?: React.ReactNode;
};
const SharedResearchPage: React.FC<SharedResearchPageProps> = ({
  onChangeSearch = noop,
  searchQuery,
  children,
  onChangeFilter = noop,
  filters,
}) => (
  <article>
    <SharedResearchPageHeader />
    <PageConstraints width="content" as="main">
      <div css={pageContentControlsStyles}>
        <ResearchOutputsSearch
          onChangeSearch={onChangeSearch}
          searchQuery={searchQuery}
          onChangeFilter={onChangeFilter}
          filters={filters}
        />
      </div>
      {children}
    </PageConstraints>
  </article>
);

export default SharedResearchPage;
