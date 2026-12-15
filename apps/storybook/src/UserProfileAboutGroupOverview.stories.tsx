import { UserProfileAboutGroupOverview } from '@asap-hub/react-components';

import { text } from './knobs';

export default {
  title: 'Templates / User Profile / About Group Overview',
};

const biography = () =>
  text(
    'Biography',
    'John Doe, PhD is an Assistant Professor at Yale University. Based in the department of Biology, John investigates how image sampling can advance sectors and industries through multi-levelled and networked innovation.',
  );

export const CnsQuest = () => (
  <UserProfileAboutGroupOverview group="cnsQuest" biography={biography()} />
);

export const ScientificAdvisoryBoard = () => (
  <UserProfileAboutGroupOverview
    group="scientificAdvisoryBoard"
    biography={biography()}
  />
);

export const Editable = () => (
  <UserProfileAboutGroupOverview
    group="cnsQuest"
    biography={biography()}
    editBiographyHref="/wrong"
  />
);
