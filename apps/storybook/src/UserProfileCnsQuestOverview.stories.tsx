import { UserProfileCnsQuestOverview } from '@asap-hub/react-components';

import { text } from './knobs';

export default {
  title: 'Templates / User Profile / CNS Quest Overview',
};

const biography = () =>
  text(
    'Biography',
    'John Doe, PhD is an Assistant Professor at Yale University. Based in the department of Biology, John investigates how image sampling can advance sectors and industries through multi-levelled and networked innovation.',
  );

export const Normal = () => (
  <UserProfileCnsQuestOverview biography={biography()} />
);

export const Editable = () => (
  <UserProfileCnsQuestOverview
    biography={biography()}
    editBiographyHref="/wrong"
  />
);
