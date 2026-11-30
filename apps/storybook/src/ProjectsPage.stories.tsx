import {
  Card,
  noop,
  ProjectsPage,
  ResultList,
} from '@asap-hub/react-components';

import { projects } from '@asap-hub/routing';
import { StaticRouter } from 'react-router';

import { NoPaddingDecorator } from './layout';

const location = projects.template + projects({}).discoveryProjects.template;

export default {
  title: 'Templates / Projects / Page',
  decorators: [NoPaddingDecorator],
};

export const Normal = () => (
  <StaticRouter location={location}>
    <ProjectsPage
      page="Discovery"
      searchQuery=""
      onChangeSearchQuery={noop}
      onChangeFilter={noop}
    >
      <ResultList
        numberOfItems={3}
        numberOfPages={2}
        currentPageIndex={0}
        renderPageHref={() => '#'}
      >
        <Card>Project one</Card>
        <Card>Project two</Card>
        <Card>Project three</Card>
      </ResultList>
    </ProjectsPage>
  </StaticRouter>
);

export const WithoutSearch = () => (
  <StaticRouter location={location}>
    <ProjectsPage page="Discovery" searchQuery="" showSearch={false}>
      Page Content
    </ProjectsPage>
  </StaticRouter>
);
