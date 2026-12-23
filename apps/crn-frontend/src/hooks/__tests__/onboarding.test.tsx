import { renderHook, waitFor } from '@testing-library/react';
import { network } from '@asap-hub/routing';
import React, { Suspense } from 'react';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { UserResponse } from '@asap-hub/model';
import { createUserResponse } from '@asap-hub/fixtures';
import { disable, enable } from '@asap-hub/flags';

import { useOnboarding } from '../onboarding';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import { getUser } from '../../network/users/api';

jest.mock('../../network/users/api');
const mockGetUser = getUser as jest.MockedFunction<typeof getUser>;
const emptyUser: UserResponse = {
  ...createUserResponse(),
  onboarded: false,
  biography: undefined,
  institution: undefined,
  jobTitle: undefined,
  city: undefined,
  country: undefined,
  teams: [],
  questions: [],
};

const wrapper =
  ({
    user,
    tab = 'research',
  }: {
    user?: UserResponse;
    tab?: 'research' | 'overview';
  }): React.FC<{ children: React.ReactNode }> =>
  ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={createTestQueryClient()}>
      <Suspense fallback="loading">
        <Auth0Provider user={{ id: user?.id, onboarded: user?.onboarded }}>
          <WhenReady>
            <MemoryRouter
              initialEntries={[
                network({})
                  .users({})
                  .user({
                    userId: user?.id ?? '',
                  })
                  [tab]({}).$,
              ]}
            >
              {children}
            </MemoryRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>
  );

describe('useOnboarding', () => {
  beforeEach(() => {
    mockGetUser.mockClear();
    disable('NEW_USER_DETAIL_PAGE');
    disable('ABOUT_ASAP_TABS');
  });

  it('handles when a user is not logged in', async () => {
    mockGetUser.mockResolvedValue(undefined);

    const { result } = renderHook(() => useOnboarding(''), {
      wrapper: wrapper({ user: undefined }),
    });

    await waitFor(
      () => {
        expect(result.current).toBeUndefined();
      },
      { timeout: 10000 },
    );
  });

  it('returns all steps required to complete the profile', async () => {
    const user = { ...emptyUser };
    mockGetUser.mockResolvedValue(user);

    const { result } = renderHook(() => useOnboarding(user.id), {
      wrapper: wrapper({ user }),
    });

    await waitFor(
      () => {
        expect(
          (result.current?.incompleteSteps ?? []).map(({ label }) => label),
        ).toEqual(['Details', 'Role', 'Expertise', 'Questions', 'Biography']);
      },
      { timeout: 10000 },
    );
  });

  it('returns incomplete step in order', async () => {
    const user = { ...emptyUser, questions: ['1', '2'] };
    mockGetUser.mockResolvedValue(user);

    const { result } = renderHook(() => useOnboarding(user.id), {
      wrapper: wrapper({ user }),
    });

    await waitFor(
      () => {
        expect(
          (result.current?.incompleteSteps ?? []).map(({ label }) => label),
        ).toEqual(['Details', 'Role', 'Expertise', 'Biography']);
      },
      { timeout: 10000 },
    );
  });

  it('calculates the modal href for every step', async () => {
    const user = {
      ...emptyUser,
      tags: [
        { id: 'cd7be4902', name: 'Expertise 1' },
        { id: 'cd7be4905', name: 'Expertise 2' },
        { id: 'cd7be4901', name: 'Expertise 3' },
        { id: 'cd7be4903', name: 'Expertise 4' },
        { id: 'cd7be4904', name: 'Expertise 5' },
      ],
    };
    mockGetUser.mockResolvedValue(user);

    const { result } = renderHook(() => useOnboarding(user.id), {
      wrapper: wrapper({ user }),
    });

    await waitFor(
      () => {
        expect(result.current).toBeTruthy();
        const [details, role, questions, bio] =
          result.current?.incompleteSteps ?? [];
        expect(details!.modalHref).toBe(
          `/network/users/${user.id}/research/edit-personal-info`,
        );
        expect(role!.modalHref).toBe(
          network({})
            .users({})
            .user({ userId: user.id })
            .research({})
            .editRole({}).$,
        );

        expect(questions!.modalHref).toBe(
          network({})
            .users({})
            .user({ userId: user.id })
            .research({})
            .editQuestions({}).$,
        );

        expect(bio!.modalHref).toBe(
          network({})
            .users({})
            .user({ userId: user.id })
            .about({})
            .editBiography({}).$,
        );
      },
      { timeout: 10000 },
    );
  });
  describe('when user role is Staff', () => {
    it('returns all steps required to complete the profile', async () => {
      const user = { ...emptyUser, role: 'Staff' as const };
      mockGetUser.mockResolvedValue(user);

      const { result } = renderHook(() => useOnboarding(user.id), {
        wrapper: wrapper({ user }),
      });

      await waitFor(
        () => {
          expect(
            (result.current?.incompleteSteps ?? []).map(({ label }) => label),
          ).toEqual(['Details', 'Role', 'Expertise', 'Biography']);
        },
        { timeout: 10000 },
      );
    });
    it('returns no incomplete steps if user has all information', async () => {
      const user = {
        ...emptyUser,
        role: 'Staff' as const,
        biography: 'my biography',
        institution: 'UCLA',
        jobTitle: 'PG',
        city: 'California',
        country: 'USA',
        responsibilities: '3pt Shooter',
      };
      mockGetUser.mockResolvedValue(user);

      const { result } = renderHook(() => useOnboarding(user.id), {
        wrapper: wrapper({ user }),
      });

      await waitFor(
        () => {
          expect(
            (result.current?.incompleteSteps ?? []).map(({ label }) => label),
          ).toEqual([]);
        },
        { timeout: 10000 },
      );
    });
  });

  describe('when NEW_USER_DETAIL_PAGE is enabled', () => {
    beforeEach(() => enable('NEW_USER_DETAIL_PAGE'));

    it('folds the questions step into the biography step', async () => {
      const user = { ...emptyUser, biography: 'my biography' };
      mockGetUser.mockResolvedValue(user);

      const { result } = renderHook(() => useOnboarding(user.id), {
        wrapper: wrapper({ user }),
      });

      await waitFor(
        () => {
          expect(result.current?.totalSteps).toBe(4);
          expect(
            (result.current?.incompleteSteps ?? []).map(({ label }) => label),
          ).toEqual(['Details', 'Role', 'Expertise', 'Biography']);
        },
        { timeout: 10000 },
      );
    });

    it('omits the biography step when biography and questions are filled', async () => {
      const user = {
        ...emptyUser,
        biography: 'my biography',
        questions: ['1', '2'],
      };
      mockGetUser.mockResolvedValue(user);

      const { result } = renderHook(() => useOnboarding(user.id), {
        wrapper: wrapper({ user }),
      });

      await waitFor(
        () => {
          expect(
            (result.current?.incompleteSteps ?? []).map(({ label }) => label),
          ).toEqual(['Details', 'Role', 'Expertise']);
        },
        { timeout: 10000 },
      );
    });

    it('points the role, expertise and biography steps to the overview tab', async () => {
      const user = { ...emptyUser };
      mockGetUser.mockResolvedValue(user);

      const { result } = renderHook(() => useOnboarding(user.id), {
        wrapper: wrapper({ user }),
      });

      const overview = network({})
        .users({})
        .user({ userId: user.id })
        .overview({});
      await waitFor(
        () => {
          expect(
            (result.current?.incompleteSteps ?? []).map(
              ({ modalHref }) => modalHref,
            ),
          ).toEqual([
            `/network/users/${user.id}/research/edit-personal-info`,
            overview.editRole({}).$,
            overview.editExpertiseAndResources({}).$,
            overview.editBiography({}).$,
          ]);
        },
        { timeout: 10000 },
      );
    });
  });

  describe('when the user is an about group member', () => {
    const aboutGroupUser: UserResponse = {
      ...emptyUser,
      isScientificAdvisoryBoardMember: true,
      tags: [],
      researchInterests: undefined,
      responsibilities: undefined,
    };

    it('asks only for the details and biography when ABOUT_ASAP_TABS is enabled', async () => {
      enable('ABOUT_ASAP_TABS');
      mockGetUser.mockResolvedValue(aboutGroupUser);

      const { result } = renderHook(() => useOnboarding(aboutGroupUser.id), {
        wrapper: wrapper({ user: aboutGroupUser, tab: 'overview' }),
      });

      await waitFor(
        () => {
          expect(result.current?.totalSteps).toBe(2);
          expect(result.current?.incompleteSteps).toEqual([
            {
              label: 'Details',
              modalHref: `/network/users/${aboutGroupUser.id}/overview/edit-personal-info`,
            },
            {
              label: 'Biography',
              modalHref: network({})
                .users({})
                .user({ userId: aboutGroupUser.id })
                .overview({})
                .editBiography({}).$,
            },
          ]);
        },
        { timeout: 10000 },
      );
    });

    it('is onboardable once the details and biography are filled', async () => {
      enable('ABOUT_ASAP_TABS');
      const user = {
        ...aboutGroupUser,
        biography: 'my biography',
        institution: 'UCLA',
        jobTitle: 'PG',
        city: 'California',
        country: 'USA',
      };
      mockGetUser.mockResolvedValue(user);

      const { result } = renderHook(() => useOnboarding(user.id), {
        wrapper: wrapper({ user, tab: 'overview' }),
      });

      await waitFor(
        () => {
          expect(result.current?.isOnboardable).toBe(true);
          expect(result.current?.incompleteSteps).toEqual([]);
        },
        { timeout: 10000 },
      );
    });

    it('asks for every step when ABOUT_ASAP_TABS is disabled', async () => {
      mockGetUser.mockResolvedValue(aboutGroupUser);

      const { result } = renderHook(() => useOnboarding(aboutGroupUser.id), {
        wrapper: wrapper({ user: aboutGroupUser }),
      });

      await waitFor(
        () => {
          expect(
            (result.current?.incompleteSteps ?? []).map(({ label }) => label),
          ).toEqual(['Details', 'Role', 'Expertise', 'Questions', 'Biography']);
        },
        { timeout: 10000 },
      );
    });
  });

  describe('for every flag combination', () => {
    const profiles = {
      grantee: emptyUser,
      staff: { ...emptyUser, role: 'Staff' as const },
      sab: { ...emptyUser, isScientificAdvisoryBoardMember: true },
      cnsQuest: { ...emptyUser, isCnsQuestMember: true },
    };
    const legacy = {
      steps: ['Details', 'Role', 'Expertise', 'Questions', 'Biography'],
      biographyTab: 'about',
    };
    const legacyStaff = {
      steps: ['Details', 'Role', 'Expertise', 'Biography'],
      biographyTab: 'about',
    };
    const newPage = {
      steps: ['Details', 'Role', 'Expertise', 'Biography'],
      biographyTab: 'overview',
    };
    const aboutGroup = {
      steps: ['Details', 'Biography'],
      biographyTab: 'overview',
    };

    it.each`
      newUserDetailPage | aboutAsapTabs | profile       | expected
      ${false}          | ${false}      | ${'grantee'}  | ${legacy}
      ${false}          | ${false}      | ${'staff'}    | ${legacyStaff}
      ${false}          | ${false}      | ${'sab'}      | ${legacy}
      ${false}          | ${false}      | ${'cnsQuest'} | ${legacy}
      ${true}           | ${false}      | ${'grantee'}  | ${newPage}
      ${true}           | ${false}      | ${'staff'}    | ${newPage}
      ${true}           | ${false}      | ${'sab'}      | ${newPage}
      ${true}           | ${false}      | ${'cnsQuest'} | ${newPage}
      ${false}          | ${true}       | ${'grantee'}  | ${legacy}
      ${false}          | ${true}       | ${'staff'}    | ${legacyStaff}
      ${false}          | ${true}       | ${'sab'}      | ${aboutGroup}
      ${false}          | ${true}       | ${'cnsQuest'} | ${aboutGroup}
      ${true}           | ${true}       | ${'grantee'}  | ${newPage}
      ${true}           | ${true}       | ${'staff'}    | ${newPage}
      ${true}           | ${true}       | ${'sab'}      | ${aboutGroup}
      ${true}           | ${true}       | ${'cnsQuest'} | ${aboutGroup}
    `(
      'NEW_USER_DETAIL_PAGE=$newUserDetailPage ABOUT_ASAP_TABS=$aboutAsapTabs asks a $profile user for $expected.steps',
      async ({
        newUserDetailPage,
        aboutAsapTabs,
        profile,
        expected,
      }: {
        newUserDetailPage: boolean;
        aboutAsapTabs: boolean;
        profile: keyof typeof profiles;
        expected: { steps: string[]; biographyTab: string };
      }) => {
        if (newUserDetailPage) enable('NEW_USER_DETAIL_PAGE');
        if (aboutAsapTabs) enable('ABOUT_ASAP_TABS');
        const user = profiles[profile];
        mockGetUser.mockResolvedValue(user);

        const { result } = renderHook(() => useOnboarding(user.id), {
          wrapper: wrapper({ user }),
        });

        await waitFor(
          () => {
            const steps = result.current?.incompleteSteps ?? [];
            expect(steps.map(({ label }) => label)).toEqual(expected.steps);
            expect(result.current?.totalSteps).toBe(expected.steps.length);
            expect(steps[steps.length - 1]?.modalHref).toBe(
              `/network/users/${user.id}/${expected.biographyTab}/edit-biography`,
            );
          },
          { timeout: 10000 },
        );
      },
    );
  });
});
