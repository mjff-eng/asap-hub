import { ComponentProps } from 'react';
import { UserResponse } from '@asap-hub/model';
import { isUserOnboardable } from '@asap-hub/validation';
import { network } from '@asap-hub/routing';
import { getAboutGroup, OnboardingFooter } from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';

import { useUserById } from '../network/users/state';
import { useCurrentUserProfileTabRoute } from './current-user-profile-tab-route';

export type UserOnboardingResult = NonNullable<
  ComponentProps<typeof OnboardingFooter>['onboardable']
>;

type ProfileTabRoute = NonNullable<
  ReturnType<typeof useCurrentUserProfileTabRoute>
>;

type ValidationField = keyof Omit<
  ReturnType<typeof isUserOnboardable>,
  'isOnboardable'
>;

type Step = UserOnboardingResult['incompleteSteps'][number] & {
  fields: ValidationField[];
};

const roleFields: ValidationField[] = [
  'teams',
  'researchInterests',
  'responsibilities',
];

const detailsStep = (profileTab: ProfileTabRoute): Step => ({
  label: 'Details',
  modalHref: profileTab({}).editPersonalInfo({}).$,
  fields: ['city', 'institution', 'country', 'jobTitle'],
});

const legacySteps = (
  profileTab: ProfileTabRoute,
  userId: string,
  isStaff: boolean,
): Step[] => {
  const userRoute = network({}).users({}).user({ userId });
  const research = userRoute.research({});
  return [
    detailsStep(profileTab),
    {
      label: 'Role',
      modalHref: research.editRole({}).$,
      fields: roleFields,
    },
    {
      label: 'Expertise',
      modalHref: research.editExpertiseAndResources({}).$,
      fields: ['tags'],
    },
    ...(isStaff
      ? []
      : [
          {
            label: 'Questions',
            modalHref: research.editQuestions({}).$,
            fields: ['questions' as const],
          },
        ]),
    {
      label: 'Biography',
      modalHref: userRoute.about({}).editBiography({}).$,
      fields: ['biography'],
    },
  ];
};

const newUserDetailPageSteps = (
  profileTab: ProfileTabRoute,
  userId: string,
): Step[] => {
  const overview = network({}).users({}).user({ userId }).overview({});
  return [
    detailsStep(profileTab),
    {
      label: 'Role',
      modalHref: overview.editRole({}).$,
      fields: roleFields,
    },
    {
      label: 'Expertise',
      modalHref: overview.editExpertiseAndResources({}).$,
      fields: ['tags'],
    },
    {
      label: 'Biography',
      modalHref: overview.editBiography({}).$,
      fields: ['biography', 'questions'],
    },
  ];
};

const aboutGroupSteps = (
  profileTab: ProfileTabRoute,
  userId: string,
): Step[] => [
  detailsStep(profileTab),
  {
    label: 'Biography',
    modalHref: network({})
      .users({})
      .user({ userId })
      .overview({})
      .editBiography({}).$,
    fields: ['biography'],
  },
];

const getSteps = ({
  profileTab,
  user,
  isAboutGroupProfile,
  isNewUserDetailPage,
}: {
  profileTab: ProfileTabRoute;
  user: UserResponse;
  isAboutGroupProfile: boolean;
  isNewUserDetailPage: boolean;
}): Step[] => {
  if (isAboutGroupProfile) {
    return aboutGroupSteps(profileTab, user.id);
  }
  return isNewUserDetailPage
    ? newUserDetailPageSteps(profileTab, user.id)
    : legacySteps(profileTab, user.id, user.role === 'Staff');
};

export const useOnboarding = (id: string): UserOnboardingResult | undefined => {
  const user = useUserById(id);
  const profileTab = useCurrentUserProfileTabRoute();
  const { isEnabled } = useFlags();

  if (!user || !profileTab) {
    return undefined;
  }
  const isAboutGroupProfile = !!getAboutGroup(user);
  const { isOnboardable, ...onboardingValidation } = isUserOnboardable(user, {
    aboutGroupProfiles: isAboutGroupProfile,
  });

  const steps = getSteps({
    profileTab,
    user,
    isAboutGroupProfile,
    isNewUserDetailPage: isEnabled('NEW_USER_DETAIL_PAGE'),
  });

  return {
    isOnboardable,
    totalSteps: steps.length,
    incompleteSteps: steps
      .filter(({ fields }) =>
        fields.some((field) => field in onboardingValidation),
      )
      .map(({ label, modalHref }) => ({ label, modalHref })),
  };
};
