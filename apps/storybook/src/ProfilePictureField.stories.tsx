import { ProfilePictureField } from '@asap-hub/react-components';
import { boolean, text } from './knobs';

export default {
  title: 'Molecules / Profile Picture Field',
  component: ProfilePictureField,
};

export const Normal = () => (
  <ProfilePictureField
    avatarUrl={text('Avatar URL', 'https://www.test.jpg')}
    firstName={text('First name', 'John')}
    lastName={text('Last name', 'Doe')}
    enabled={boolean('Enabled', true)}
    onImageSelect={() => {}}
    onImageRemove={() => {}}
  />
);
