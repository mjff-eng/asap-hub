import { Route, Routes, useNavigate } from 'react-router';
import {
  PersonalInfoDrawer,
  PersonalInfoModal,
  ContactInfoDrawer,
  ContactInfoModal,
  contactInfoServerErrorPaths,
  ConfirmModal,
} from '@asap-hub/react-components';
import { UserResponse } from '@asap-hub/model';
import { useFlags } from '@asap-hub/react-context';
import { network } from '@asap-hub/routing';
import {
  Frame,
  loadInstitutionOptions,
  toServerValidationError,
} from '@asap-hub/frontend-utils';

import { usePatchUserById } from './state';
import { useManageUserAvatar } from './useManageUserAvatar';
import countrySuggestions from './country-suggestions';

interface EditingProps {
  user: UserResponse;
  backHref: string;
}

const Editing: React.FC<EditingProps> = ({ user, backHref }) => {
  const navigate = useNavigate();
  const { isEnabled } = useFlags();
  const route = network({}).users({}).user({ userId: user.id }).about({});

  const patchUser = usePatchUserById(user.id);
  // the avatar is committed on form save, immediately followed by patchUser
  // which refreshes the Auth0 token, so the avatar mutation skips its own refresh
  const { onImageSelect, onImageRemove } = useManageUserAvatar(user.id, {
    refreshToken: false,
  });

  return (
    <Routes>
      <Route
        path={route.editPersonalInfo.template}
        element={
          <Frame title="Edit Personal Information">
            {isEnabled('NEW_USER_DETAIL_PAGE') ? (
              <PersonalInfoDrawer
                {...user}
                countrySuggestions={countrySuggestions.map(
                  ({ countryName }) => countryName,
                )}
                loadInstitutionOptions={loadInstitutionOptions}
                backHref={backHref}
                onSave={patchUser}
                onImageSelect={onImageSelect}
                onImageRemove={onImageRemove}
              />
            ) : (
              <PersonalInfoModal
                {...user}
                countrySuggestions={countrySuggestions.map(
                  ({ countryName }) => countryName,
                )}
                loadInstitutionOptions={loadInstitutionOptions}
                backHref={backHref}
                onSave={patchUser}
                onImageSelect={onImageSelect}
                onImageRemove={onImageRemove}
              />
            )}
          </Frame>
        }
      />
      <Route
        path={route.editContactInfo.template}
        element={
          <Frame title="Edit Contact Information">
            {isEnabled('NEW_USER_DETAIL_PAGE') ? (
              <ContactInfoDrawer
                {...user}
                email={user.contactEmail}
                personalEmail={user.personalEmail}
                fallbackEmail={user.email}
                backHref={backHref}
                onSave={(data) =>
                  patchUser(data).catch(
                    toServerValidationError(contactInfoServerErrorPaths),
                  )
                }
              />
            ) : (
              <ContactInfoModal
                {...user}
                email={user.contactEmail}
                personalEmail={user.personalEmail}
                fallbackEmail={user.email}
                backHref={backHref}
                onSave={(data) =>
                  patchUser(data).catch(
                    toServerValidationError(contactInfoServerErrorPaths),
                  )
                }
              />
            )}
          </Frame>
        }
      />
      <Route
        path={route.editOnboarded.template}
        element={
          <Frame title="Publish your profile">
            <ConfirmModal
              backHref={backHref}
              successHref="/"
              title="Ready to publish your profile?"
              description="In order to show you the Hub, we will need to make your profile public to the Hub network. Would you like to continue?"
              error="There was an error and we were unable to publish your profile"
              cancelText="Cancel"
              confirmText="Publish Profile"
              onSave={async () => {
                await patchUser({ onboarded: true });
                void navigate(backHref);
              }}
            />
          </Frame>
        }
      />
    </Routes>
  );
};

export default Editing;
