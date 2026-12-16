import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mediaBelow } from '../../layout';
import Drawer from '../Drawer';

const props = {
  open: true,
  title: 'Main details',
  onClose: jest.fn(),
  children: 'Drawer content',
};

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders the title as the dialog name and the children', () => {
  render(<Drawer {...props} />);

  expect(
    screen.getByRole('dialog', { name: 'Main details' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Drawer content')).toBeVisible();
});

it('opens as a modal dialog when open', () => {
  const showModal = jest.spyOn(HTMLDialogElement.prototype, 'showModal');
  render(<Drawer {...props} />);

  expect(showModal).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('dialog')).toHaveAttribute('open');
  showModal.mockRestore();
});

it('does not open when closed', () => {
  render(<Drawer {...props} open={false} />);

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('closes the dialog after the slide-out transition', async () => {
  const { rerender } = render(<Drawer {...props} />);
  const dialog = screen.getByRole('dialog');

  rerender(<Drawer {...props} open={false} />);
  expect(dialog).toHaveAttribute('open');

  await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
});

describe('closing', () => {
  it('calls onClose when the back button is clicked', async () => {
    render(<Drawer {...props} />);

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose on Escape and stops it becoming a close request', () => {
    render(<Drawer {...props} />);
    const dialog = screen.getByRole('dialog');
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    fireEvent(screen.getByRole('button', { name: 'Back' }), escape);

    expect(props.onClose).toHaveBeenCalledTimes(1);
    expect(escape.defaultPrevented).toBe(true);
    expect(dialog).toHaveAttribute('open');
  });

  it('ignores other keys', async () => {
    render(<Drawer {...props} />);

    await userEvent.keyboard('{Enter}');

    expect(props.onClose).not.toHaveBeenCalled();
  });

  it('calls onClose on other close requests instead of closing straight away', () => {
    render(<Drawer {...props} />);
    const dialog = screen.getByRole('dialog');
    const cancel = new Event('cancel', { cancelable: true });

    fireEvent(dialog, cancel);

    expect(props.onClose).toHaveBeenCalledTimes(1);
    expect(cancel.defaultPrevented).toBe(true);
  });

  it('calls onClose when the backdrop is clicked', () => {
    render(<Drawer {...props} />);

    fireEvent.click(screen.getByRole('dialog'));

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when the content is clicked', async () => {
    render(<Drawer {...props} />);

    await userEvent.click(screen.getByText('Drawer content'));

    expect(props.onClose).not.toHaveBeenCalled();
  });
});

describe('footer', () => {
  it('renders the action button with the given label', async () => {
    const onClick = jest.fn();
    render(<Drawer {...props} action={{ label: 'Save', onClick }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disables the action button when not enabled', () => {
    render(
      <Drawer
        {...props}
        action={{ label: 'Save', onClick: jest.fn(), enabled: false }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('disables the action button while loading', () => {
    render(
      <Drawer
        {...props}
        action={{ label: 'Save', onClick: jest.fn(), loading: true }}
      />,
    );

    expect(screen.getByRole('button', { name: /Save/ })).toBeDisabled();
  });

  it('renders a custom footer', () => {
    render(<Drawer {...props} footer={<p>Custom footer</p>} />);

    expect(screen.getByText('Custom footer')).toBeVisible();
  });

  it('renders no footer without an action or custom footer', () => {
    const { container } = render(<Drawer {...props} />);

    expect(container.querySelector('footer')).not.toBeInTheDocument();
  });
});

describe('sheet variant', () => {
  const sheetProps = {
    open: true,
    variant: 'sheet' as const,
    label: 'Learn more',
    onClose: jest.fn(),
    children: 'Sheet content',
  };

  it('uses the label as the dialog name and renders the children', () => {
    render(<Drawer {...sheetProps} />);

    expect(
      screen.getByRole('dialog', { name: 'Learn more' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sheet content')).toBeVisible();
  });

  it('renders no back button and no heading', () => {
    render(<Drawer {...sheetProps} />);

    expect(
      screen.queryByRole('button', { name: 'Back' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('sits at the bottom of the screen below tablet', () => {
    render(<Drawer {...sheetProps} />);

    expect(screen.getByRole('dialog')).toHaveStyleRule('inset', 'auto 0 0 0', {
      media: mediaBelow.tablet.replace('@media ', ''),
    });
  });
});

it('locks page scrolling while open and restores it on close', () => {
  document.body.style.overflow = 'auto';
  const { rerender } = render(<Drawer {...props} />);

  expect(document.body.style.overflow).toBe('hidden');

  rerender(<Drawer {...props} open={false} />);
  expect(document.body.style.overflow).toBe('auto');
});

describe('when the browser closes the dialog itself', () => {
  it('finishes closing', () => {
    const onCloseEnd = jest.fn();
    render(<Drawer {...props} onCloseEnd={onCloseEnd} />);

    fireEvent(screen.getByRole('dialog'), new Event('close'));

    expect(onCloseEnd).toHaveBeenCalledTimes(1);
  });

  it('does not finish twice after a normal close', async () => {
    const onCloseEnd = jest.fn();
    const { rerender } = render(<Drawer {...props} onCloseEnd={onCloseEnd} />);
    const dialog = screen.getByRole('dialog');

    rerender(<Drawer {...props} open={false} onCloseEnd={onCloseEnd} />);
    await waitFor(() => expect(onCloseEnd).toHaveBeenCalledTimes(1));
    fireEvent(dialog, new Event('close'));

    expect(onCloseEnd).toHaveBeenCalledTimes(1);
  });
});
