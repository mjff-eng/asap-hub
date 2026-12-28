import { UserResponse } from '@asap-hub/model';

// Older profiles have legacy numeric ids, which publons.com still resolves.
export const USER_SOCIAL_RESEARCHER_ID = /^([a-z]{1,3}-\d{4}-20\d\d|\d+)$/i;
export const USER_SOCIAL_NOT_URL = /^(?!\s*http(s?):\/\/)\S+/i;
export const VALID_ORCID = /^\d{4}-\d{4}-\d{4}-\d{3}(\d|X)$/;

export type UserValidationFields = Partial<
  Pick<
    { [P in keyof UserResponse]: { valid: boolean } },
    | 'questions'
    | 'teams'
    | 'institution'
    | 'jobTitle'
    | 'city'
    | 'country'
    | 'biography'
    | 'tags'
    | 'responsibilities'
    | 'researchInterests'
  >
>;

export type UserValidationResponse = {
  isOnboardable: boolean;
} & UserValidationFields;

type UserOnboardableOptions = {
  aboutGroupProfiles?: boolean;
};

export const isUserOnboardable = (
  user: UserResponse,
  { aboutGroupProfiles = false }: UserOnboardableOptions = {},
): UserValidationResponse => {
  const response: Omit<UserValidationResponse, 'isOnboardable'> = {};
  const isAboutGroupProfile =
    aboutGroupProfiles &&
    !!(user.isScientificAdvisoryBoardMember || user.isCnsQuestMember);

  if (!isAboutGroupProfile && user.role !== 'Staff' && user.role !== 'Guest') {
    if (user.questions.length < 2) {
      response.questions = { valid: false };
    }

    if (user.teams.length === 0) {
      response.teams = { valid: false };
    }
    if (!user.researchInterests) {
      response.researchInterests = { valid: false };
    }
  }

  if (!user.institution) {
    response.institution = { valid: false };
  }

  if (!user.jobTitle) {
    response.jobTitle = { valid: false };
  }

  if (!user.city) {
    response.city = { valid: false };
  }

  if (!user.country) {
    response.country = { valid: false };
  }

  if (!user.biography) {
    response.biography = { valid: false };
  }

  if (!isAboutGroupProfile) {
    if (!user.tags || user.tags.length < 5) {
      response.tags = { valid: false };
    }

    if (!user.responsibilities) {
      response.responsibilities = { valid: false };
    }
  }

  if (Object.keys(response).length === 0) {
    return {
      isOnboardable: true,
    };
  }
  return { ...response, isOnboardable: false };
};
