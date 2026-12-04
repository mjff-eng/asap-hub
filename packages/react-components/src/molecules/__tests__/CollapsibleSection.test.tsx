import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import CollapsibleSection from '../CollapsibleSection';

it('renders the title as a heading with a toggle button', () => {
  render(<CollapsibleSection title="Name">content</CollapsibleSection>);

  expect(screen.getByRole('heading', { name: 'Name' })).toContainElement(
    screen.getByRole('button', { name: 'Name' }),
  );
});

it('is collapsed by default', () => {
  render(<CollapsibleSection title="Name">content</CollapsibleSection>);

  expect(screen.getByRole('button', { name: 'Name' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  expect(screen.getByText('content')).not.toBeVisible();
});

it('can start expanded', () => {
  render(
    <CollapsibleSection title="Name" expanded>
      content
    </CollapsibleSection>,
  );

  expect(screen.getByRole('button', { name: 'Name' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  expect(screen.getByText('content')).toBeVisible();
});

it('expands and collapses when the title is clicked', async () => {
  render(<CollapsibleSection title="Name">content</CollapsibleSection>);
  const toggle = screen.getByRole('button', { name: 'Name' });

  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('content')).toBeVisible();

  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText('content')).not.toBeVisible();
});

it('controls the content it toggles', () => {
  render(<CollapsibleSection title="Name">content</CollapsibleSection>);

  expect(screen.getByRole('button', { name: 'Name' })).toHaveAttribute(
    'aria-controls',
    screen.getByText('content').id,
  );
});

it('keeps field values while collapsed', async () => {
  render(
    <CollapsibleSection title="Name" expanded>
      <input aria-label="First name" />
    </CollapsibleSection>,
  );
  const toggle = screen.getByRole('button', { name: 'Name' });

  await userEvent.type(screen.getByLabelText('First name'), 'Jane');
  await userEvent.click(toggle);
  await userEvent.click(toggle);

  expect(screen.getByLabelText('First name')).toHaveValue('Jane');
});

it('expands when a field inside fails validation', () => {
  render(
    <form>
      <CollapsibleSection title="Name">
        <input aria-label="First name" required />
      </CollapsibleSection>
    </form>,
  );

  act(() => {
    (
      screen.getByLabelText('First name') as HTMLInputElement
    ).form!.checkValidity();
  });

  expect(screen.getByRole('button', { name: 'Name' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  expect(screen.getByLabelText('First name')).toBeVisible();
});

it('stays collapsed when its fields are valid', () => {
  render(
    <form>
      <CollapsibleSection title="Name">
        <input aria-label="First name" required defaultValue="Jane" />
      </CollapsibleSection>
    </form>,
  );

  act(() => {
    (
      screen.getByLabelText('First name') as HTMLInputElement
    ).form!.checkValidity();
  });

  expect(screen.getByRole('button', { name: 'Name' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});
