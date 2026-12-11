import { InterestGroupsPage } from '@asap-hub/gp2-components';
import { Loading, NotFoundPage } from '@asap-hub/react-components';
import { gp2 } from '@asap-hub/routing';
import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Frame from '../Frame';

const loadInterestGroupDetail = () =>
  import(
    /* webpackChunkName: "interest-group-detail" */ './InterestGroupDetail'
  );

const InterestGroupDetail = lazy(loadInterestGroupDetail);

const { interestGroups } = gp2;

const RoutesComponent: React.FC<Record<string, never>> = () => {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadInterestGroupDetail();
  }, []);

  const { pathname } = useLocation();

  return (
    <Suspense key={pathname} fallback={<Loading />}>
      <Routes>
        <Route
          index
          element={
            <Frame title="Interest Groups">
              <InterestGroupsPage />
            </Frame>
          }
        />
        <Route
          path={interestGroups({}).interestGroup.template}
          element={
            <Frame title="Interest Group">
              <InterestGroupDetail />
            </Frame>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default RoutesComponent;
