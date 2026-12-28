import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import ProfilePictureField from '../ProfilePictureField';

const props: ComponentProps<typeof ProfilePictureField> = {
  firstName: 'John',
  lastName: 'Doe',
  onImageSelect: jest.fn(),
  onImageRemove: jest.fn(),
};

const avatarUrl = 'https://example.com/a.png';
const fileInput = () =>
  screen.getByLabelText<HTMLInputElement>('Profile picture file');

beforeEach(jest.resetAllMocks);

it('shows the helper text with and without a picture', () => {
  const helper = 'PNG or JPG, at least 200 by 200 pixels and up to 10 MB.';
  const { rerender } = render(<ProfilePictureField {...props} />);
  expect(screen.getByText(helper)).toBeVisible();

  rerender(<ProfilePictureField {...props} avatarUrl={avatarUrl} />);
  expect(screen.getByText(helper)).toBeVisible();
});

it('offers only to upload when there is no picture', () => {
  render(<ProfilePictureField {...props} />);

  expect(screen.getByRole('button', { name: /upload picture/i })).toBeVisible();
  expect(screen.queryByRole('button', { name: /edit/i })).toBeNull();
  expect(screen.queryByRole('button', { name: /remove/i })).toBeNull();
});

it('offers to edit and remove when there is a picture', () => {
  render(<ProfilePictureField {...props} avatarUrl={avatarUrl} />);

  expect(screen.getByRole('button', { name: /edit/i })).toBeVisible();
  expect(screen.getByRole('button', { name: /remove/i })).toBeVisible();
  expect(screen.queryByRole('button', { name: /upload picture/i })).toBeNull();
});

it.each([
  { name: /upload picture/i, url: undefined },
  { name: /edit/i, url: avatarUrl },
])('opens the file picker from the $name button', async ({ name, url }) => {
  render(<ProfilePictureField {...props} avatarUrl={url} />);
  const click = jest.spyOn(fileInput(), 'click');

  await userEvent.click(screen.getByRole('button', { name }));

  expect(click).toHaveBeenCalled();
});

it('calls onImageSelect with the chosen file and clears the input', async () => {
  render(<ProfilePictureField {...props} />);
  const file = new File(['avatar'], 'avatar.png', { type: 'image/png' });

  await userEvent.upload(fileInput(), file);

  expect(props.onImageSelect).toHaveBeenCalledWith(file);
  expect(fileInput().value).toBe('');
});

it('calls onImageRemove when Remove is clicked', async () => {
  render(<ProfilePictureField {...props} avatarUrl={avatarUrl} />);

  await userEvent.click(screen.getByRole('button', { name: /remove/i }));

  expect(props.onImageRemove).toHaveBeenCalled();
});

it('disables the controls when not enabled', () => {
  render(
    <ProfilePictureField {...props} avatarUrl={avatarUrl} enabled={false} />,
  );

  expect(screen.getByRole('button', { name: /edit/i })).toBeDisabled();
  expect(screen.getByRole('button', { name: /remove/i })).toBeDisabled();
  expect(fileInput()).toBeDisabled();
});
