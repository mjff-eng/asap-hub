import '@emotion/jest';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Toast, { ToastAccents } from '../Toast';
import { noop } from '../../utils';

it('renders the children and default icon', () => {
  const { getByText, getByTitle } = render(<Toast>error message</Toast>);
  expect(getByText('error message')).toBeVisible();
  expect(getByTitle('Error Icon')).toBeInTheDocument();
});

it('renders a custom icon in place of the accent icon', () => {
  const { getByTitle, queryByTitle } = render(
    <Toast
      accent="warning"
      icon={
        <svg>
          <title>Custom</title>
        </svg>
      }
    >
      Text
    </Toast>,
  );
  expect(getByTitle('Custom')).toBeInTheDocument();
  expect(queryByTitle('Warning')).not.toBeInTheDocument();
});

it('does not render a close button by default', () => {
  const { queryByText } = render(<Toast>error message</Toast>);
  expect(queryByText(/close/i)).not.toBeInTheDocument();
});
describe('when closable', () => {
  it('renders a close button', () => {
    const { getByTitle } = render(<Toast onClose={noop}>error message</Toast>);
    expect(getByTitle(/close/i)).toBeInTheDocument();
  });

  it('emits close events', async () => {
    const handleClose = jest.fn();
    const { getByTitle } = render(
      <Toast onClose={handleClose}>error message</Toast>,
    );

    await userEvent.click(getByTitle(/close/i));
    expect(handleClose).toHaveBeenCalled();
  });
});

it.each<{
  accent: ToastAccents;
  iconTitle: string;
}>([
  { accent: 'error', iconTitle: 'Error Icon' },
  { accent: 'info', iconTitle: 'Information' },
  { accent: 'warning', iconTitle: 'Warning' },
  { accent: 'success', iconTitle: 'Success' },
  { accent: 'successLarge', iconTitle: 'Success Large' },
])(
  'render the $iconTitle icon for Toast accent $accent',
  ({ accent, iconTitle }) => {
    const { getByTitle } = render(<Toast accent={accent}>Text</Toast>);
    expect(getByTitle(iconTitle)).toBeInTheDocument();
  },
);

describe('as the alert banner of a page', () => {
  it('has 4px above and below and 16px at the sides at every breakpoint', () => {
    const { getByText } = render(<Toast banner>message</Toast>);
    const section = getByText('message').closest('section');
    expect(section).toHaveStyleRule('padding', '0.25rem 1em');
    expect(section).toHaveStyleRule('padding-top', '0.25rem', {
      media: '(min-width: 40.0625em)',
    });
    expect(section).toHaveStyleRule('padding-bottom', '0.25rem', {
      media: '(min-width: 40.0625em)',
    });
  });

  it('keeps the close button 16px from the side', () => {
    const { getByRole } = render(
      <Toast banner onClose={jest.fn()}>
        message
      </Toast>,
    );
    expect(getByRole('button', { name: 'Close' })).toHaveStyleRule(
      'right',
      '16px',
    );
  });
});

it('renders a border when rounded', () => {
  const { container } = render(
    <Toast accent="warning" rounded>
      Text
    </Toast>,
  );
  const { borderWidth, borderRadius } = getComputedStyle(
    container.querySelector('section')!,
  );
  expect(borderWidth).toBe('1px');
  expect(borderRadius).toBe('8px');
});

it('removes the border but keeps the rounded corners when borderless', () => {
  const { container } = render(
    <Toast accent="warning" rounded borderless>
      Text
    </Toast>,
  );
  const { borderWidth, borderRadius } = getComputedStyle(
    container.querySelector('section')!,
  );
  expect(borderWidth).toBe('0px');
  expect(borderRadius).toBe('8px');
});
