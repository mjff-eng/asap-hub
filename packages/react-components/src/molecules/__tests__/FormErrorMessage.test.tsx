import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FormErrorMessage from '../FormErrorMessage';

it('announces the message as an alert', () => {
  render(<FormErrorMessage>2 fields need fixing.</FormErrorMessage>);

  expect(screen.getByRole('alert')).toHaveTextContent('2 fields need fixing.');
});

it('shows the title before the message', () => {
  render(
    <FormErrorMessage title="Details not saved.">Try again.</FormErrorMessage>,
  );

  expect(screen.getByText('Details not saved.')).toBeVisible();
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Details not saved.Try again.',
  );
});

it('shows the alert icon by default and a custom icon when given', () => {
  const { rerender } = render(<FormErrorMessage>Message</FormErrorMessage>);
  expect(screen.getByTitle('Alert circle')).toBeInTheDocument();

  rerender(
    <FormErrorMessage icon={<svg data-testid="custom" />}>
      Message
    </FormErrorMessage>,
  );
  expect(screen.getByTestId('custom')).toBeInTheDocument();
  expect(screen.queryByTitle('Alert circle')).not.toBeInTheDocument();
});

it('has no dismiss button unless it can be dismissed', () => {
  render(<FormErrorMessage>Message</FormErrorMessage>);

  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

it('calls onDismiss when dismissed', async () => {
  const onDismiss = jest.fn();
  render(<FormErrorMessage onDismiss={onDismiss}>Message</FormErrorMessage>);

  await userEvent.click(
    screen.getByRole('button', { name: 'Dismiss message' }),
  );

  expect(onDismiss).toHaveBeenCalledTimes(1);
});
