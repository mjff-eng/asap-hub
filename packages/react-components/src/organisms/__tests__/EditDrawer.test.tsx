import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import EditDrawer from '../EditDrawer';

const renderDrawer = (props: { action?: { label?: string } } = {}) =>
  render(
    <MemoryRouter>
      <EditDrawer<{ name: string }>
        title="Details"
        backHref="/back"
        defaultValues={{ name: '' }}
        onSave={jest.fn()}
        {...props}
      >
        {() => <p>fields</p>}
      </EditDrawer>
    </MemoryRouter>,
  );

it('labels the action Save by default', () => {
  renderDrawer();

  expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
});

it('uses a custom action label', () => {
  renderDrawer({ action: { label: 'Publish' } });

  expect(screen.getByRole('button', { name: 'Publish' })).toBeInTheDocument();
});
