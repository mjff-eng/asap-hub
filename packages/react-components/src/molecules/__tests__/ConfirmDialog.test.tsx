import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ConfirmDialog from '../ConfirmDialog';

const props = {
  open: true,
  title: 'Discard changes?',
  description: 'All the information you’ve entered will be lost.',
  confirmText: 'Discard',
  cancelText: 'Keep editing',
  onConfirm: jest.fn(),
  onCancel: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders the title as the name and the description', () => {
  render(<ConfirmDialog {...props} />);

  expect(
    screen.getByRole('alertdialog', { name: 'Discard changes?' }),
  ).toHaveAccessibleDescription(
    'All the information you’ve entered will be lost.',
  );
});

it('opens as a modal dialog when open', () => {
  const showModal = jest.spyOn(HTMLDialogElement.prototype, 'showModal');
  render(<ConfirmDialog {...props} />);

  expect(showModal).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alertdialog')).toHaveAttribute('open');
  showModal.mockRestore();
});

it('does not open when closed', () => {
  render(<ConfirmDialog {...props} open={false} />);

  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
});

it('closes when open changes to false', () => {
  const { rerender } = render(<ConfirmDialog {...props} />);
  const dialog = screen.getByRole('alertdialog');

  rerender(<ConfirmDialog {...props} open={false} />);

  expect(dialog).not.toHaveAttribute('open');
});

it('calls onConfirm when the confirm button is clicked', async () => {
  render(<ConfirmDialog {...props} />);

  await userEvent.click(screen.getByRole('button', { name: 'Discard' }));

  expect(props.onConfirm).toHaveBeenCalledTimes(1);
  expect(props.onCancel).not.toHaveBeenCalled();
});

describe('cancelling', () => {
  it('calls onCancel when the cancel button is clicked', async () => {
    render(<ConfirmDialog {...props} />);

    await userEvent.click(screen.getByRole('button', { name: 'Keep editing' }));

    expect(props.onCancel).toHaveBeenCalledTimes(1);
    expect(props.onConfirm).not.toHaveBeenCalled();
  });

  it('calls onCancel on Escape and stops it becoming a close request', () => {
    render(<ConfirmDialog {...props} />);
    const dialog = screen.getByRole('alertdialog');
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    fireEvent(screen.getByRole('button', { name: 'Discard' }), escape);

    expect(props.onCancel).toHaveBeenCalledTimes(1);
    expect(escape.defaultPrevented).toBe(true);
    expect(dialog).toHaveAttribute('open');
  });

  it('calls onCancel on other close requests instead of closing straight away', () => {
    render(<ConfirmDialog {...props} />);
    const cancel = new Event('cancel', { cancelable: true });

    fireEvent(screen.getByRole('alertdialog'), cancel);

    expect(props.onCancel).toHaveBeenCalledTimes(1);
    expect(cancel.defaultPrevented).toBe(true);
  });

  it('calls onCancel when the backdrop is clicked', () => {
    render(<ConfirmDialog {...props} />);

    fireEvent.click(screen.getByRole('alertdialog'));

    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('does not call onCancel when the content is clicked', async () => {
    render(<ConfirmDialog {...props} />);

    await userEvent.click(screen.getByText('Discard changes?'));

    expect(props.onCancel).not.toHaveBeenCalled();
  });
});

describe('when the browser closes the dialog itself', () => {
  it('calls onCancel while open', () => {
    render(<ConfirmDialog {...props} />);

    fireEvent(screen.getByRole('alertdialog'), new Event('close'));

    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('does not call onCancel once closed', () => {
    const { rerender } = render(<ConfirmDialog {...props} />);
    const dialog = screen.getByRole('alertdialog', { hidden: true });

    rerender(<ConfirmDialog {...props} open={false} />);
    fireEvent(dialog, new Event('close'));

    expect(props.onCancel).not.toHaveBeenCalled();
  });
});
