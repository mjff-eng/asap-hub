import { Frame } from '@asap-hub/frontend-utils';
import { ASAP_TEAM_NAME, UserResponse } from '@asap-hub/model';
import {
  BiographyQuestionsDrawer,
  BiographyQuestionsModal,
  ExpertiseAndResourcesDrawer,
  ExpertiseAndResourcesModal,
  RoleDrawer,
  RoleModal,
  TagsDrawer,
  UserProfileOverview,
} from '@asap-hub/react-components';
import { useFlags, useUserProfileContext } from '@asap-hub/react-context';
import { network } from '@asap-hub/routing';
import { Route, Routes } from 'react-router';

import { usePatchUserById } from './state';
import { useResearchTags } from '../../shared-state';

type OverviewProps = {
  user: UserResponse;
};

const Overview: React.FC<OverviewProps> = ({ user }) => {
  const { isOwnProfile } = useUserProfileContext();
  const { isEnabled } = useFlags();

  const route = network({}).users({}).user({ userId: user.id }).overview({});

  const patchUser = usePatchUserById(user.id);
  const researchTags = useResearchTags();
  const isTeamAsapMember =
    isEnabled('ABOUT_ASAP_TABS') &&
    user.teams.some(
      (team) => team.displayName === ASAP_TEAM_NAME && !team.inactiveSinceDate,
    );

  return (
    <>
      <UserProfileOverview
        {...user}
        editHrefs={
          isOwnProfile
            ? {
                biography: route.editBiography({}).$,
                expertiseAndResources: route.editExpertiseAndResources({}).$,
                role: route.editRole({}).$,
              }
            : undefined
        }
      />
      {isOwnProfile && (
        <Routes>
          <Route
            path={route.editBiography.template}
            element={
              <Frame title="Edit Biography">
                {isEnabled('NEW_USER_DETAIL_PAGE') ? (
                  <BiographyQuestionsDrawer
                    {...user}
                    backHref={route.$}
                    onSave={(updates) => patchUser(updates)}
                  />
                ) : (
                  <BiographyQuestionsModal
                    {...user}
                    backHref={route.$}
                    onSave={(updates) => patchUser(updates)}
                  />
                )}
              </Frame>
            }
          />
          <Route
            path={route.editExpertiseAndResources.template}
            element={
              <Frame
                title={
                  isTeamAsapMember
                    ? 'Edit Tags'
                    : 'Edit Expertise and Resources'
                }
              >
                {isEnabled('NEW_USER_DETAIL_PAGE') ? (
                  isTeamAsapMember ? (
                    <TagsDrawer
                      {...user}
                      backHref={route.$}
                      onSave={(updates) => patchUser(updates)}
                      suggestions={researchTags}
                    />
                  ) : (
                    <ExpertiseAndResourcesDrawer
                      {...user}
                      backHref={route.$}
                      onSave={(updates) => patchUser(updates)}
                      suggestions={researchTags}
                    />
                  )
                ) : (
                  <ExpertiseAndResourcesModal
                    {...user}
                    backHref={route.$}
                    onSave={(updates) => patchUser(updates)}
                    suggestions={researchTags}
                  />
                )}
              </Frame>
            }
          />
          <Route
            path={route.editRole.template}
            element={
              <Frame title="Edit Role">
                {isEnabled('NEW_USER_DETAIL_PAGE') ? (
                  <RoleDrawer
                    {...user}
                    backHref={route.$}
                    onSave={(updates) => patchUser(updates)}
                  />
                ) : (
                  <RoleModal
                    {...user}
                    backHref={route.$}
                    onSave={(updates) => patchUser(updates)}
                  />
                )}
              </Frame>
            }
          />
        </Routes>
      )}
    </>
  );
};

export default Overview;
