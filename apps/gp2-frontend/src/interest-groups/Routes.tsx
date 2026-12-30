import { InterestGroupsPage } from '@asap-hub/gp2-components';
import { Loading, NotFoundPage } from '@asap-hub/react-components';
import { gp2 } from '@asap-hub/routing';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Frame from '../Frame';

const loadInterestGroupDirectory = () =>
  import(
    /* webpackChunkName: "interest-group-directory" */ './InterestGroupDirectory'
  );
const loadInterestGroupDetail = () =>
  import(
    /* webpackChunkName: "interest-group-detail" */ './InterestGroupDetail'
  );

const InterestGroupDirectory = lazy(loadInterestGroupDirectory);
const InterestGroupDetail = lazy(loadInterestGroupDetail);

const { interestGroups } = gp2;

const RoutesComponent: React.FC<Record<string, never>> = () => {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadInterestGroupDirectory().then(loadInterestGroupDetail);
  }, []);

  const { pathname, search } = useLocation();
  const [currentTime] = useState(new Date());

  return (
    <Suspense key={pathname} fallback={<Loading />}>
      <Routes>
        <Route
          index
          element={
            <InterestGroupsPage>
              <Frame key={search} title="Interest Groups">
                <InterestGroupDirectory />
              </Frame>
            </InterestGroupsPage>
          }
        />
        <Route
          path={`${interestGroups({}).interestGroup.template}/*`}
          element={
            <Frame title="Interest Group">
              <InterestGroupDetail currentTime={currentTime} />
            </Frame>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default RoutesComponent;
