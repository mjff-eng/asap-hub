import { Frame } from '@asap-hub/frontend-utils';
import { UserResponse } from '@asap-hub/model';
import {
  AboutGroup,
  BiographyQuestionsModal,
  UserProfileAboutGroupOverview,
} from '@asap-hub/react-components';
import { useUserProfileContext } from '@asap-hub/react-context';
import { network } from '@asap-hub/routing';
import { Route, Routes } from 'react-router';

import { usePatchUserById } from './state';

type AboutGroupOverviewProps = {
  user: UserResponse;
  group: AboutGroup;
};

const AboutGroupOverview: React.FC<AboutGroupOverviewProps> = ({
  user,
  group,
}) => {
  const { isOwnProfile } = useUserProfileContext();

  const route = network({}).users({}).user({ userId: user.id }).overview({});

  const patchUser = usePatchUserById(user.id);

  return (
    <>
      <UserProfileAboutGroupOverview
        group={group}
        biography={user.biography}
        editBiographyHref={isOwnProfile ? route.editBiography({}).$ : undefined}
      />
      {isOwnProfile && (
        <Routes>
          <Route
            path={route.editBiography.template}
            element={
              <Frame title="Edit Biography">
                <BiographyQuestionsModal
                  {...user}
                  backHref={route.$}
                  hideQuestions
                  onSave={(updates) => patchUser(updates)}
                />
              </Frame>
            }
          />
        </Routes>
      )}
    </>
  );
};

export default AboutGroupOverview;
