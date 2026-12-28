import { Layout } from '@asap-hub/gp2-components';
import { Loading, NotFoundPage } from '@asap-hub/react-components';
import { useCurrentUserGP2, useFlags } from '@asap-hub/react-context';
import { gp2 as gp2Route } from '@asap-hub/routing';

import { FC, Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Frame from './Frame';
import { useUserById } from './users/state';

const {
  workingGroups: workingGroupsRoute,
  interestGroups: interestGroupsRoute,
  users: usersRoute,
  projects: projectsRoute,
  events: eventsRoute,
  outputs: outputsRoute,
  newsList: newsRoute,
  tags: tagsRoute,
} = gp2Route;
const loadDashboard = () =>
  import(/* webpackChunkName: "dashboard" */ './dashboard/Dashboard');

const loadWorkingGroups = () =>
  import(/* webpackChunkName: "working-groups" */ './working-groups/Routes');

const loadInterestGroups = () =>
  import(/* webpackChunkName: "interest-groups" */ './interest-groups/Routes');

const loadProjects = () =>
  import(/* webpackChunkName: "projects" */ './projects/Routes');

const loadUsers = () =>
  import(/* webpackChunkName: "users" */ './users/Routes');

const loadEvents = () =>
  import(/* webpackChunkName: "events" */ './events/Routes');

const loadOutputs = () =>
  import(/* webpackChunkName: "outputs" */ './outputs/Routes');

const loadNews = () => import(/* webpackChunkName: "news" */ './news/Routes');

const loadTags = () => import(/* webpackChunkName: "tags" */ './tags/Routes');

const uniqueById = <T extends { id: string }>(items: ReadonlyArray<T>): T[] => {
  const seen = new Set<string>();
  return items.filter(({ id }) => !seen.has(id) && seen.add(id));
};

const Dashboard = lazy(loadDashboard);
const WorkingGroups = lazy(loadWorkingGroups);
const InterestGroups = lazy(loadInterestGroups);
const Projects = lazy(loadProjects);
const Users = lazy(loadUsers);
const Events = lazy(loadEvents);
const Outputs = lazy(loadOutputs);
const News = lazy(loadNews);
const Tags = lazy(loadTags);

const OnboardedApp: FC<Record<string, never>> = () => {
  const location = useLocation();
  const { isEnabled } = useFlags();
  // Show the general page loader only when the first part of the pathname changes "/network", "/shared-research", etc.
  // Sub routes ("/network/users/:userId") need to add the "key" property to the `Router` handling that sub-path.
  const topLevelRoute = location.pathname.split('/')[1] || '';
  const user = useCurrentUserGP2();

  // eslint-disable-next-line no-restricted-syntax
  useEffect(() => {
    // order by the likelyhood of user navigating there
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadDashboard()
      .then(loadUsers)
      .then(loadWorkingGroups)
      .then(loadProjects)
      .then(loadEvents)
      .then(loadOutputs)
      .then(loadNews)
      .then(loadTags);
  });

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const userId = user!.id;
  const {
    projects = [],
    workingGroups = [],
    interestGroups = [],
  } = useUserById(userId) || {};

  return (
    <Layout
      userId={userId}
      projects={uniqueById(projects)}
      workingGroups={uniqueById(workingGroups)}
      interestGroups={uniqueById(interestGroups)}
    >
      <Suspense key={topLevelRoute} fallback={<Loading />}>
        <Routes>
          <Route
            index
            element={
              <Frame title="Dashboard">
                <Dashboard />
              </Frame>
            }
          />
          <Route
            path={`${usersRoute.template}/*`}
            element={
              <Frame title="Users">
                <Users />
              </Frame>
            }
          />
          <Route
            path={`${workingGroupsRoute.template}/*`}
            element={
              <Frame title="Working Groups">
                <WorkingGroups />
              </Frame>
            }
          />
          {isEnabled('GP2_INTEREST_GROUPS') && (
            <Route
              path={`${interestGroupsRoute.template}/*`}
              element={
                <Frame title="Interest Groups">
                  <InterestGroups />
                </Frame>
              }
            />
          )}
          <Route
            path={`${projectsRoute.template}/*`}
            element={
              <Frame title="Projects">
                <Projects />
              </Frame>
            }
          />
          <Route
            path={`${eventsRoute.template}/*`}
            element={
              <Frame title="Events">
                <Events />
              </Frame>
            }
          />
          <Route
            path={`${outputsRoute.template}/*`}
            element={
              <Frame title="Outputs">
                <Outputs />
              </Frame>
            }
          />
          <Route
            path={`${newsRoute.template}/*`}
            element={
              <Frame title="News">
                <News />
              </Frame>
            }
          />
          <Route
            path={`${tagsRoute.template}/*`}
            element={
              <Frame title="Tags">
                <Tags />
              </Frame>
            }
          />

          <Route
            path="*"
            element={
              <Frame title="Not Found">
                <NotFoundPage />
              </Frame>
            }
          />
        </Routes>
      </Suspense>
    </Layout>
  );
};

export default OnboardedApp;
