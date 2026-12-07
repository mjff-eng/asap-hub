import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import CheckboxSection from '../CheckboxSection';

const props: ComponentProps<typeof CheckboxSection<string>> = {
  title: 'Fruits',
  options: [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
  ],
  values: new Set(),
  onToggleOption: jest.fn(),
  onToggleSection: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders the section and its options unchecked', () => {
  render(<CheckboxSection {...props} />);

  expect(screen.getByRole('checkbox', { name: 'Fruits' })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Apple' })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Banana' })).not.toBeChecked();
});

it('is partially checked when some options are selected', () => {
  render(<CheckboxSection {...props} values={new Set(['apple'])} />);

  const section = screen.getByRole('checkbox', { name: 'Fruits' });
  expect(section).toBePartiallyChecked();
  expect(section).not.toBeChecked();
});

it('is checked when every option is selected', () => {
  render(<CheckboxSection {...props} values={new Set(['apple', 'banana'])} />);

  const section = screen.getByRole('checkbox', { name: 'Fruits' });
  expect(section).toBeChecked();
  expect(section).not.toBePartiallyChecked();
});

it('is not checked when there are no options', () => {
  render(<CheckboxSection {...props} options={[]} />);

  expect(screen.getByRole('checkbox', { name: 'Fruits' })).not.toBeChecked();
});

it.each([
  ['none', new Set<string>(), true],
  ['some', new Set(['apple']), true],
  ['all', new Set(['apple', 'banana']), false],
])(
  'asks to toggle the section when %s of the options are selected',
  async (_, values, expected) => {
    render(<CheckboxSection {...props} values={values} />);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Fruits' }));

    expect(props.onToggleSection).toHaveBeenCalledWith(expected);
  },
);

it('reports the option that was clicked', async () => {
  render(<CheckboxSection {...props} />);

  await userEvent.click(screen.getByRole('checkbox', { name: 'Banana' }));

  expect(props.onToggleOption).toHaveBeenCalledWith('banana');
});

it('disables every checkbox', () => {
  render(<CheckboxSection {...props} enabled={false} />);

  screen
    .getAllByRole('checkbox')
    .forEach((checkbox) => expect(checkbox).toBeDisabled());
});

it('collapses and expands the options', async () => {
  render(<CheckboxSection {...props} />);

  const toggle = screen.getByRole('button', { name: 'Collapse Fruits' });
  expect(toggle).toHaveAttribute('aria-expanded', 'true');

  await userEvent.click(toggle);

  expect(screen.getByRole('button', { name: 'Expand Fruits' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  expect(
    screen.queryByRole('checkbox', { name: 'Apple' }),
  ).not.toBeInTheDocument();
});

it('can start collapsed', () => {
  render(<CheckboxSection {...props} initiallyExpanded={false} />);

  expect(
    screen.queryByRole('checkbox', { name: 'Apple' }),
  ).not.toBeInTheDocument();
});

it('shows the info text when given', () => {
  render(<CheckboxSection {...props} info="Only ripe fruits" />);

  expect(screen.getByText('Only ripe fruits')).toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: 'Fruits' })).toBeInTheDocument();
});

it('shows no info by default', () => {
  render(<CheckboxSection {...props} />);

  expect(screen.getAllByRole('button')).toHaveLength(1);
});
