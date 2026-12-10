import gp2Users from './gp2/users';
import network from './network';

const crnUser = network.children.users.children.user.children;
const gp2User = gp2Users.children.user.children;

/**
 * Edit modals open over their page, so opening or closing one keeps the page's scroll
 */
const modalRoutes = [
  // CRN
  crnUser.overview.children.editPersonalInfo,
  crnUser.overview.children.editContactInfo,
  crnUser.overview.children.editOnboarded,
  crnUser.overview.children.editBiography,
  crnUser.overview.children.editQuestions,
  crnUser.overview.children.editExpertiseAndResources,
  crnUser.overview.children.editRole,
  crnUser.research.children.editTeamMembership,
  // GP2
  gp2User.overview.children.editKeyInfo,
  gp2User.overview.children.editContactInfo,
  gp2User.overview.children.editBiography,
  gp2User.overview.children.editTags,
  gp2User.overview.children.editQuestions,
  gp2User.overview.children.editFundingStreams,
  gp2User.overview.children.editContributingCohorts,
];

const modalPatterns = modalRoutes.map(
  ({ template }) => new RegExp(`${template.replace(/:[^/]+/g, '[^/]+')}/?$`),
);

const isModalPathname = (pathname?: string) =>
  !!pathname && modalPatterns.some((pattern) => pattern.test(pathname));

export const isModalRoute = (from?: string, to?: string) =>
  isModalPathname(from) || isModalPathname(to);
