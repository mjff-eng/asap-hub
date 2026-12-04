import { Paragraph } from '../atoms';
import { pageContentControlsStyles } from '../layout';
import { SearchAndFilter } from '../organisms';
import { Option, Title } from '../organisms/CheckboxGroup';
import ProjectsPageHeader, { ProjectsPageType } from './ProjectsPageHeader';
import PageConstraints from './PageConstraints';

type ProjectsPageProps = {
  page: ProjectsPageType;
  filters?: Set<string>;
  onChangeFilter?: (filter: string) => void;
  searchQuery: string;
  onChangeSearchQuery?: (newSearchQuery: string) => void;
  showSearch?: boolean;
  filterOptions?: ReadonlyArray<Option<string> | Title>;
  children?: React.ReactNode;
};

const projectDescriptions: Record<ProjectsPageType, string> = {
  Discovery:
    'Discovery Projects are collaborative research projects whose primary objective is to advance scientific understanding within a defined theme or area of inquiry. These projects are carried out by Discovery Teams.',
  Resource:
    'Resource Projects are projects whose primary objective is to generate research tools, materials, or infrastructure for the scientific community to leverage, or to re-analyze existing datasets to ensure that maximum insights are gained from data already collected. ',
  Trainee:
    'Trainee Projects provide early-career scientists with dedicated support to expand their expertise and build independent research capacity.',
};

const ProjectsPage: React.FC<ProjectsPageProps> = ({
  page,
  searchQuery,
  onChangeSearchQuery,
  filters,
  onChangeFilter,
  showSearch = true,
  filterOptions = [],
  children,
}) => (
  <article>
    <ProjectsPageHeader page={page} />
    <PageConstraints width="content" as="main">
      {showSearch && (
        <div css={pageContentControlsStyles}>
          <Paragraph accent="tertiary" noMargin>
            {projectDescriptions[page]}
          </Paragraph>
          <SearchAndFilter
            onChangeSearch={onChangeSearchQuery}
            searchQuery={searchQuery}
            onChangeFilter={onChangeFilter}
            filters={filters}
            filterOptions={filterOptions}
            searchPlaceholder="Enter project name, keyword, …"
          />
        </div>
      )}
      {children}
    </PageConstraints>
  </article>
);

export default ProjectsPage;
