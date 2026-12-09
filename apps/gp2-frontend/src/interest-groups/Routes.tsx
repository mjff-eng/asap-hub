import { InterestGroupsPage } from '@asap-hub/gp2-components';
import { NotFoundPage } from '@asap-hub/react-components';
import { Route, Routes } from 'react-router';
import Frame from '../Frame';

const RoutesComponent: React.FC<Record<string, never>> = () => (
  <Routes>
    <Route
      index
      element={
        <Frame title="Interest Groups">
          <InterestGroupsPage />
        </Frame>
      }
    />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default RoutesComponent;
