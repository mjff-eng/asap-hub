import { ReactNode, Suspense, useState, useCallback } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createUserResponse } from '@asap-hub/fixtures';
import { disable, enable } from '@asap-hub/flags';
import { invalidEmailMessage } from '@asap-hub/react-components';
import { network } from '@asap-hub/routing';
import { User } from '@auth0/auth0-spa-js';
import {
  Auth0Provider,
  WhenReady,
} from '@asap-hub/crn-frontend/src/auth/test-utils';
import {
  BackendError,
  createTestQueryClient,
  loadInstitutionOptions,
} from '@asap-hub/frontend-utils';
import { ToastContext } from '@asap-hub/react-context';
import imageCompression from 'browser-image-compression';

import Editing from '../Editing';
import { patchUser, postUserAvatar, deleteUserAvatar } from '../api';
import CheckOnboarded from '../../../auth/CheckOnboarded';

jest.mock('../api');
jest.mock('browser-image-compression');
jest.mock('@asap-hub/frontend-utils', () => {
  const actual = jest.requireActual('@asap-hub/frontend-utils');
  return {
    ...actual,
    loadInstitutionOptions: jest.fn(),
  };
});

const mockPatchUser = patchUser as jest.MockedFunction<typeof patchUser>;
const mockPostUserAvatar = postUserAvatar as jest.MockedFunction<
  typeof postUserAvatar
>;
const mockDeleteUserAvatar = deleteUserAvatar as jest.MockedFunction<
  typeof deleteUserAvatar
>;
const mockLoadInstitutionOptions =
  loadInstitutionOptions as jest.MockedFunction<typeof loadInstitutionOptions>;
const imageCompressionMock = imageCompression as jest.MockedFunction<
  typeof imageCompression
>;
imageCompressionMock.getDataUrlFromFile = jest.requireActual(
  'browser-image-compression',
).getDataUrlFromFile;

const id = '42';

const renderWithRoot = (children: ReactNode): ReturnType<typeof render> =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{ id }}>
          <WhenReady>{children}</WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>,
  );
const aboutRoute = network({}).users({}).user({ userId: id }).about;
const aboutPath =
  network.template +
  network({}).users.template +
  network({}).users({}).user.template +
  aboutRoute.template;
const { editPersonalInfo, editContactInfo, editOnboarded } = aboutRoute({});

beforeEach(() => jest.resetAllMocks());

beforeEach(() => {
  disable('NEW_USER_DETAIL_PAGE');
});

describe('with NEW_USER_DETAIL_PAGE enabled', () => {
  beforeEach(() => enable('NEW_USER_DETAIL_PAGE'));

  it.each([
    { route: editPersonalInfo, title: 'Main details' },
    { route: editContactInfo, title: 'Contact details' },
  ])(
    'opens $title in a drawer and goes back when closed',
    async ({ route, title }) => {
      const { findByRole, getByRole, findByText } = renderWithRoot(
        <MemoryRouter initialEntries={[route({}).$]}>
          <Routes>
            <Route path={aboutPath} element={<>Profile</>} />
            <Route
              path={`${aboutPath}/*`}
              element={
                <Editing user={createUserResponse()} backHref={aboutPath} />
              }
            />
          </Routes>
        </MemoryRouter>,
      );

      expect(await findByRole('dialog', { name: title })).toBeInTheDocument();
      await userEvent.click(getByRole('button', { name: 'Back' }));
      expect(await findByText('Profile')).toBeVisible();
    },
  );

  it('saves the contact details drawer', async () => {
    const { findByPlaceholderText, getByRole, findByText } = renderWithRoot(
      <MemoryRouter initialEntries={[editContactInfo({}).$]}>
        <Routes>
          <Route path={aboutPath} element={<>Profile</>} />
          <Route
            path={`${aboutPath}/*`}
            element={
              <Editing user={createUserResponse()} backHref={aboutPath} />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.type(
      await findByPlaceholderText('Add a personal email'),
      'jane@gmail.com',
    );
    await userEvent.click(getByRole('button', { name: 'Save' }));

    expect(await findByText('Profile')).toBeVisible();
    expect(mockPatchUser).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ personalEmail: 'jane@gmail.com' }),
      expect.anything(),
    );
  });

  describe('the main details drawer', () => {
    const renderDrawer = (avatarUrl?: string) =>
      renderWithRoot(
        <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
          <Routes>
            <Route path={aboutPath} element={<>Profile</>} />
            <Route
              path={`${aboutPath}/*`}
              element={
                <Editing
                  user={{ ...createUserResponse(), id, avatarUrl }}
                  backHref={aboutPath}
                />
              }
            />
          </Routes>
        </MemoryRouter>,
      );

    beforeEach(() => {
      URL.createObjectURL = jest.fn(() => 'blob:preview');
      URL.revokeObjectURL = jest.fn();
    });

    it('uploads the staged profile picture on save', async () => {
      const { findByLabelText, getByRole, findByText } = renderDrawer();
      imageCompressionMock.mockImplementationOnce((fileToCompress) =>
        Promise.resolve(fileToCompress),
      );

      await userEvent.upload(
        (await findByLabelText('Profile picture file')) as HTMLInputElement,
        new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' }),
      );
      expect(mockPostUserAvatar).not.toHaveBeenCalled();

      await userEvent.click(getByRole('button', { name: 'Save' }));

      expect(await findByText('Profile')).toBeVisible();
      expect(mockPostUserAvatar).toHaveBeenCalledWith(
        id,
        expect.objectContaining({ avatar: expect.any(String) }),
        expect.any(String),
      );
      expect(mockPatchUser).toHaveBeenCalled();
    });

    it('removes the profile picture on save', async () => {
      const { findByRole, getByRole, findByText } = renderDrawer(
        'https://example.com/a.png',
      );

      await userEvent.click(await findByRole('button', { name: 'Remove' }));
      expect(mockDeleteUserAvatar).not.toHaveBeenCalled();

      await userEvent.click(getByRole('button', { name: 'Save' }));

      expect(await findByText('Profile')).toBeVisible();
      expect(mockDeleteUserAvatar).toHaveBeenCalledWith(id, expect.any(String));
    });
  });
});

describe.each([editPersonalInfo, editContactInfo])('the %s modal', (route) => {
  it('goes back when closed', async () => {
    const { findByText, findByTitle } = renderWithRoot(
      <MemoryRouter initialEntries={[route({}).$]}>
        <Routes>
          <Route path={aboutPath} element={<>Profile</>} />
          <Route
            path={`${aboutPath}/*`}
            element={
              <Editing user={createUserResponse()} backHref={aboutPath} />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(await findByTitle(/close/i));
    expect(await findByText('Profile')).toBeVisible();
  });

  it('goes back when saved', async () => {
    const { findByText } = renderWithRoot(
      <MemoryRouter initialEntries={[route({}).$]}>
        <Routes>
          <Route path={aboutPath} element={<>Profile</>} />
          <Route
            path={`${aboutPath}/*`}
            element={
              <Editing user={createUserResponse()} backHref={aboutPath} />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(await findByText(/save/i));
    expect(await findByText('Profile')).toBeVisible();
  });
});

describe('the personal info modal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLoadInstitutionOptions.mockResolvedValue([]);
    URL.createObjectURL = jest.fn(() => 'blob:preview');
    URL.revokeObjectURL = jest.fn();
  });

  it('searches and displays results from organisations api', async () => {
    mockLoadInstitutionOptions.mockResolvedValue(['ExampleInst']);
    const { findByDisplayValue, findByText } = renderWithRoot(
      <Auth0Provider user={{ id }}>
        <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
          <Routes>
            <Route
              path={`${aboutPath}/*`}
              element={
                <Editing
                  user={{
                    ...createUserResponse(),
                    institution: 'NCU',
                  }}
                  backHref={aboutPath}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </Auth0Provider>,
    );

    await userEvent.type(await findByDisplayValue('NCU'), ' 1');
    expect(await findByText('ExampleInst')).toBeVisible();
    expect(mockLoadInstitutionOptions).toHaveBeenCalledWith('NCU 1');
  });

  it('saves changes', async () => {
    const {
      findByText,
      findByLabelText,
      getByDisplayValue,
      queryByText,
      queryByDisplayValue,
    } = renderWithRoot(
      <Auth0Provider user={{ id }}>
        <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
          <Routes>
            <Route
              path={`${aboutPath}/*`}
              element={
                <Editing
                  user={{
                    ...createUserResponse(),
                    id,
                    city: 'Lon',
                  }}
                  backHref={aboutPath}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </Auth0Provider>,
    );

    await userEvent.type(await findByLabelText(/city/i), 'don');
    expect(getByDisplayValue('London')).toBeVisible();

    await userEvent.click(await findByText(/save/i));
    await waitFor(() => {
      expect(queryByText(/loading/i)).not.toBeInTheDocument();
      expect(queryByDisplayValue('London')).not.toBeInTheDocument();
    });
    expect(mockPatchUser).toHaveBeenLastCalledWith(
      id,
      expect.objectContaining({
        city: 'London',
      }),
      expect.any(String),
    );
  });

  it('uploads the staged profile photo on save', async () => {
    const { findByLabelText, findByText } = renderWithRoot(
      <Auth0Provider user={{ id }}>
        <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
          <Routes>
            <Route
              path={`${aboutPath}/*`}
              element={
                <Editing
                  user={{ ...createUserResponse(), id }}
                  backHref={aboutPath}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </Auth0Provider>,
    );

    imageCompressionMock.mockImplementationOnce((fileToCompress) =>
      Promise.resolve(fileToCompress),
    );
    const file = new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' });
    await userEvent.upload(
      (await findByLabelText(/upload profile photo/i, {
        selector: 'input',
      })) as HTMLInputElement,
      file,
    );

    // staged only, not yet uploaded
    expect(mockPostUserAvatar).not.toHaveBeenCalled();

    await userEvent.click(await findByText(/save/i));

    await waitFor(() =>
      expect(mockPostUserAvatar).toHaveBeenCalledWith(
        id,
        expect.objectContaining({ avatar: expect.any(String) }),
        expect.any(String),
      ),
    );
  });

  it('removes the profile photo on save', async () => {
    const { findByRole, findByText } = renderWithRoot(
      <Auth0Provider user={{ id }}>
        <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
          <Routes>
            <Route
              path={`${aboutPath}/*`}
              element={
                <Editing
                  user={{
                    ...createUserResponse(),
                    id,
                    avatarUrl: 'https://example.com/a.png',
                  }}
                  backHref={aboutPath}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </Auth0Provider>,
    );

    await userEvent.click(await findByRole('button', { name: /remove/i }));

    // staged only, not yet removed
    expect(mockDeleteUserAvatar).not.toHaveBeenCalled();

    await userEvent.click(await findByText(/save/i));

    await waitFor(() =>
      expect(mockDeleteUserAvatar).toHaveBeenCalledWith(id, expect.any(String)),
    );
  });

  it('refreshes the Auth0 user only once on save (not per avatar mutation)', async () => {
    // refreshUser is only invoked by the mutation hooks (not auth bootstrap),
    // so it is a reliable signal that the avatar mutation deferred its refresh
    const refreshUser = jest.fn().mockResolvedValue(undefined);
    const { findByLabelText, findByText } = render(
      <QueryClientProvider client={createTestQueryClient()}>
        <Suspense fallback="loading">
          <Auth0Provider user={{ id }} auth0Overrides={() => ({ refreshUser })}>
            <WhenReady>
              <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
                <Routes>
                  <Route
                    path={`${aboutPath}/*`}
                    element={
                      <Editing
                        user={{ ...createUserResponse(), id }}
                        backHref={aboutPath}
                      />
                    }
                  />
                </Routes>
              </MemoryRouter>
            </WhenReady>
          </Auth0Provider>
        </Suspense>
      </QueryClientProvider>,
    );

    imageCompressionMock.mockImplementationOnce((fileToCompress) =>
      Promise.resolve(fileToCompress),
    );
    const file = new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' });
    await userEvent.upload(
      (await findByLabelText(/upload profile photo/i, {
        selector: 'input',
      })) as HTMLInputElement,
      file,
    );
    await userEvent.click(await findByText(/save/i));

    await waitFor(() => expect(mockPostUserAvatar).toHaveBeenCalled());
    // patchUser refreshes once; the avatar mutation defers its refresh
    await waitFor(() => expect(refreshUser).toHaveBeenCalledTimes(1));
  });

  it('toasts when removing the profile photo fails on save', async () => {
    const toast = jest.fn();
    mockDeleteUserAvatar.mockRejectedValueOnce(new Error('500'));
    const { findByRole, findByText } = render(
      <QueryClientProvider client={createTestQueryClient()}>
        <Suspense fallback="loading">
          <Auth0Provider user={{ id }}>
            <WhenReady>
              <ToastContext.Provider value={toast}>
                <MemoryRouter initialEntries={[editPersonalInfo({}).$]}>
                  <Routes>
                    <Route
                      path={`${aboutPath}/*`}
                      element={
                        <Editing
                          user={{
                            ...createUserResponse(),
                            id,
                            avatarUrl: 'https://example.com/a.png',
                          }}
                          backHref={aboutPath}
                        />
                      }
                    />
                  </Routes>
                </MemoryRouter>
              </ToastContext.Provider>
            </WhenReady>
          </Auth0Provider>
        </Suspense>
      </QueryClientProvider>,
    );

    await userEvent.click(await findByRole('button', { name: /remove/i }));
    await userEvent.click(await findByText(/save/i));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.stringMatching(/unable to remove your picture/i),
      ),
    );
  });
});

describe('the contact info modal', () => {
  it('passes user data to contact info modal', async () => {
    const { findByDisplayValue } = renderWithRoot(
      <MemoryRouter initialEntries={[editContactInfo({}).$]}>
        <Routes>
          <Route
            path={`${aboutPath}/*`}
            element={
              <Editing
                user={{
                  ...createUserResponse(),
                  social: { github: 'github' },
                }}
                backHref={aboutPath}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(await findByDisplayValue('github')).toBeVisible();
  });
  it('uses the contact email as the email value', async () => {
    const { findByLabelText } = renderWithRoot(
      <MemoryRouter initialEntries={[editContactInfo({}).$]}>
        <Routes>
          <Route
            path={`${aboutPath}/*`}
            element={
              <Editing
                user={{
                  ...createUserResponse(),
                  contactEmail: 'contact@example.com',
                }}
                backHref={aboutPath}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await findByLabelText(/contact e-?mail/i)).toHaveValue(
      'contact@example.com',
    );
  });

  it('saves changes', async () => {
    const {
      findByText,
      findByLabelText,
      getByDisplayValue,
      queryByText,
      queryByDisplayValue,
    } = renderWithRoot(
      <MemoryRouter initialEntries={[`/profile${editContactInfo.template}`]}>
        <Routes>
          <Route
            path="/profile/*"
            element={
              <Editing
                user={{
                  ...createUserResponse(),
                  id,
                  contactEmail: 'contact@example.com',
                }}
                backHref="/profile"
              />
            }
          />
          <Route path="/profile" element={<>Profile</>} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.type(await findByLabelText(/contact e-?mail/i), 'm');
    expect(getByDisplayValue('contact@example.comm')).toBeVisible();

    await userEvent.click(await findByText(/save/i));
    await waitFor(() => {
      expect(queryByText(/loading/i)).not.toBeInTheDocument();
      expect(queryByDisplayValue('Yorkshire')).not.toBeInTheDocument();
    });
    expect(mockPatchUser).toHaveBeenLastCalledWith(
      id,
      expect.objectContaining({ contactEmail: 'contact@example.comm' }),
      expect.any(String),
    );
  });

  // The modal cannot read a BackendError; this wiring is what turns the API's
  // 400 into the field's inline error rather than the generic toast.
  const rejectWith = (instancePath: string) => {
    mockPatchUser.mockRejectedValueOnce(
      new BackendError(
        'failed',
        {
          error: 'Bad Request',
          message: 'Validation error',
          statusCode: 400,
          data: [
            {
              instancePath,
              keyword: 'pattern',
              params: {},
              schemaPath: `#/properties${instancePath}/pattern`,
            },
          ],
        },
        400,
      ),
    );
  };

  const renderContactInfo = () =>
    renderWithRoot(
      <MemoryRouter initialEntries={[`/profile${editContactInfo.template}`]}>
        <Routes>
          <Route
            path="/profile/*"
            element={
              <Editing
                user={{ ...createUserResponse(), id }}
                backHref="/profile"
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

  it.each(['/contactEmail', '/personalEmail'])(
    'reports an API rejection of %s on that field',
    async (instancePath) => {
      rejectWith(instancePath);
      // setServerErrors lands outside act(); the assertion below is the proof.
      const consoleMock = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});
      const { findByText } = renderContactInfo();

      await userEvent.click(await findByText(/save/i));

      expect(await findByText(invalidEmailMessage)).toBeVisible();
      consoleMock.mockRestore();
    },
  );

  it('reports generically when the rejection names another field', async () => {
    rejectWith('/jobTitle');
    const { findByText } = renderContactInfo();

    await userEvent.click(await findByText(/save/i));

    expect(await findByText(/unable to save your changes/i)).toBeVisible();
  });
});

describe('the onboarded modal', () => {
  it('saves changes', async () => {
    const { findByText } = renderWithRoot(
      <MemoryRouter initialEntries={[`/profile${editOnboarded.template}`]}>
        <Routes>
          <Route
            path="/profile/*"
            element={
              <Editing
                user={{
                  ...createUserResponse(),
                  id,
                  onboarded: false,
                }}
                backHref="/profile"
              />
            }
          />
          <Route path="/" element={<>Homepage</>} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(await findByText(/publish profile/i));
    await waitFor(() => {
      expect(mockPatchUser).toHaveBeenLastCalledWith(
        id,
        expect.objectContaining({ onboarded: true }),
        expect.any(String),
      );
    });
  });

  it('redirects to homepage', async () => {
    window.alert = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const initialUser: User = {
      ...createUserResponse(),
      id,
      onboarded: false,
    };
    const ownProfileRoute = network({})
      .users({})
      .user({ userId: initialUser.id })
      .about({});
    const ownProfileBasePath = network({})
      .users({})
      .user({ userId: initialUser.id }).$;

    // Mock patchUser to return updated user
    mockPatchUser.mockResolvedValue({
      ...createUserResponse(),
      id,
      onboarded: true,
    });

    // Location display helper
    const LocationDisplay = () => {
      const location = useLocation();
      return <div data-testid="location">{location.pathname}</div>;
    };

    // Component to manage user state
    const TestComponent = () => {
      const [currentUser, setCurrentUser] = useState(initialUser);

      // Stable refreshUser callback that updates the user state
      const handleRefreshUser = useCallback(async () => {
        // Use a new object to ensure React detects the change
        setCurrentUser((prev) => ({
          ...prev,
          onboarded: true,
        }));
        // Wait for React to process the state update and for Auth0Provider's useEffect to run
        // This ensures the auth0 object is recreated with the updated user before navigation
        await new Promise((resolve) => {
          setTimeout(resolve, 50);
        });
      }, []);

      // Stable auth0Overrides function - only override refreshUser, let Auth0Provider handle user updates
      const auth0Overrides = useCallback(
        () => ({
          refreshUser: handleRefreshUser,
        }),
        [handleRefreshUser],
      );

      return (
        <QueryClientProvider client={createTestQueryClient()}>
          <Suspense fallback="loading">
            <Auth0Provider user={currentUser} auth0Overrides={auth0Overrides}>
              <WhenReady>
                <MemoryRouter
                  initialEntries={[ownProfileRoute.editOnboarded({}).$]}
                >
                  <LocationDisplay />
                  <CheckOnboarded>
                    <Routes>
                      <Route
                        path={`${ownProfileBasePath}/*`}
                        element={
                          <Routes>
                            <Route
                              path="about/*"
                              element={
                                <Editing
                                  user={{
                                    ...createUserResponse(),
                                    ...currentUser,
                                  }}
                                  backHref={ownProfileRoute.$}
                                />
                              }
                            />
                          </Routes>
                        }
                      />
                      <Route path="/" element={<>Homepage!</>} />
                    </Routes>
                  </CheckOnboarded>
                </MemoryRouter>
              </WhenReady>
            </Auth0Provider>
          </Suspense>
        </QueryClientProvider>
      );
    };

    const { findByText, findByTestId } = render(<TestComponent />);

    await userEvent.click(await findByText(/publish profile/i));
    await waitFor(() => {
      expect(mockPatchUser).toHaveBeenLastCalledWith(
        id,
        expect.objectContaining({ onboarded: true }),
        expect.any(String),
      );
    });

    await waitFor(
      async () => {
        const locationElement = await findByTestId('location');
        expect(locationElement.textContent).toBe('/');
      },
      { timeout: 5000 },
    );

    // Verify homepage is rendered after successful navigation
    expect(await findByText('Homepage!')).toBeVisible();
  });
});
