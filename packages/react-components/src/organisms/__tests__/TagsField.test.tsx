import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import TagsField, { validateTags } from '../TagsField';

const toTags = (names: string[]) => names.map((name) => ({ id: name, name }));

const props: ComponentProps<typeof TagsField> = {
  value: toTags(['1', '2']),
  onChange: jest.fn(),
  onBlur: jest.fn(),
  suggestions: toTags(['1', '2', '3']),
};

describe('validateTags', () => {
  it('accepts 5 tags', () => {
    expect(validateTags(toTags(['1', '2', '3', '4', '5']))).toBe(true);
  });

  it('asks for at least 5 tags', () => {
    expect(validateTags(toTags(['1', '2', '3', '4']))).toBe(
      'Please select at least 5 tags.',
    );
  });
});

it('renders the selected tags and the support link', () => {
  render(<TagsField {...props} />);

  expect(screen.getByText('1')).toBeVisible();
  expect(screen.getByText('2')).toBeVisible();
  expect(
    screen.getByRole('link', { name: 'Ask ASAP to add a new tag' }),
  ).toBeVisible();
});

it('passes the selected tags on', async () => {
  const onChange = jest.fn();
  render(<TagsField {...props} onChange={onChange} />);

  await userEvent.type(screen.getByLabelText(/tags\s*\(required\)/i), '3');
  await userEvent.tab();

  expect(onChange).toHaveBeenLastCalledWith(toTags(['1', '2', '3']));
});

it('shows the validation message', () => {
  render(
    <TagsField
      {...props}
      customValidationMessage="Please select at least 5 tags."
    />,
  );

  expect(screen.getByText('Please select at least 5 tags.')).toBeVisible();
});
