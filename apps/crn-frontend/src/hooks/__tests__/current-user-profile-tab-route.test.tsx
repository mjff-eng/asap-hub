import { User } from '@asap-hub/auth';
import { network } from '@asap-hub/routing';
import { renderHook, waitFor } from '@testing-library/react';
import React, { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';

import { Auth0Provider } from '../../auth/test-utils';
import { useCurrentUserProfileTabRoute } from '../current-user-profile-tab-route';

const MemoryRouterWithFuture = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

it('returns undefined when not logged in', () => {
  const { result } = renderHook(() => useCurrentUserProfileTabRoute(), {
    wrapper: MemoryRouterWithFuture,
  });
  expect(result.current).toBe(undefined);
});
const wrapper =
  ({
    currentRoute,
    user,
  }: {
    currentRoute: string;
    user?: Partial<User>;
  }): React.FC<{ children: React.ReactNode }> =>
  ({ children }: { children: React.ReactNode }) => (
    <Auth0Provider user={user}>
      <MemoryRouter initialEntries={[currentRoute]}>{children}</MemoryRouter>
    </Auth0Provider>
  );
it('returns undefined when on different user profile', async () => {
  const userId = 'test123';
  const route = network({})
    .users({})
    .user({
      userId: 'someone-else',
    })
    .research({});

  const { result } = renderHook(() => useCurrentUserProfileTabRoute(), {
    wrapper: wrapper({ currentRoute: route.$, user: { id: userId } }),
  });

  await waitFor(
    () => {
      expect(result.current).toBeUndefined();
    },
    { timeout: 10000 },
  );
});
describe('match logged in user on their own profile tab', () => {
  it('returns route when on about', async () => {
    const userId = 'test123';
    const route = network({}).users({}).user({ userId }).about({});

    const { result } = renderHook(() => useCurrentUserProfileTabRoute(), {
      wrapper: wrapper({ currentRoute: route.$, user: { id: userId } }),
    });

    await waitFor(
      () => {
        expect(result.current).toBeTruthy();
        expect(result.current && result.current({}).$).toEqual(route.$);
      },
      { timeout: 10000 },
    );
  });

  it('returns route when on memberships', async () => {
    const userId = 'test123';
    const route = network({}).users({}).user({ userId }).memberships({});

    const { result } = renderHook(() => useCurrentUserProfileTabRoute(), {
      wrapper: wrapper({ currentRoute: route.$, user: { id: userId } }),
    });

    await waitFor(
      () => {
        expect(result.current).toBeTruthy();
        expect(result.current && result.current({}).$).toEqual(route.$);
      },
      { timeout: 10000 },
    );
  });

  it('returns route when on outputs', async () => {
    const userId = 'test123';
    const route = network({}).users({}).user({ userId }).outputs({});

    const { result } = renderHook(() => useCurrentUserProfileTabRoute(), {
      wrapper: wrapper({ currentRoute: route.$, user: { id: userId } }),
    });

    await waitFor(
      () => {
        expect(result.current).toBeTruthy();
        expect(result.current && result.current({}).$).toEqual(route.$);
      },
      { timeout: 10000 },
    );
  });

  it('returns route when on research', async () => {
    const userId = 'test123';
    const route = network({}).users({}).user({ userId }).research({});

    const { result } = renderHook(() => useCurrentUserProfileTabRoute(), {
      wrapper: wrapper({ currentRoute: route.$, user: { id: userId } }),
    });

    await waitFor(
      () => {
        expect(result.current).toBeTruthy();
        expect(result.current && result.current({}).$).toEqual(route.$);
      },
      { timeout: 10000 },
    );
  });
});
