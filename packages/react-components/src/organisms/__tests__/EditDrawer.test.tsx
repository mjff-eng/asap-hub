import { ServerValidationError } from '@asap-hub/model';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { Controller } from 'react-hook-form';
import { MemoryRouter } from 'react-router';

import { LabeledTextField } from '../../molecules';
import { mockActErrorsInConsole } from '../../test-utils';
import EditDrawer from '../EditDrawer';

type Values = { name: string };

const renderDrawer = (
  props: Partial<ComponentProps<typeof EditDrawer<Values>>> = {},
) =>
  render(
    <MemoryRouter>
      <EditDrawer<Values>
        title="Details"
        backHref="/back"
        defaultValues={{ name: '' }}
        onSave={jest.fn()}
        {...props}
      >
        {({ control }) => (
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <LabeledTextField
                title="Name"
                value={field.value}
                onChange={field.onChange}
                customValidationMessage={fieldState.error?.message}
              />
            )}
          />
        )}
      </EditDrawer>
    </MemoryRouter>,
  );

const rejectWith = (instancePath: string) => () =>
  Promise.reject(
    new ServerValidationError([
      {
        instancePath,
        keyword: 'pattern',
        params: {},
        schemaPath: `#/properties${instancePath}/pattern`,
      },
    ]),
  );

it('labels the action Save by default', () => {
  renderDrawer();

  expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
});

it('uses a custom action label', () => {
  renderDrawer({ action: { label: 'Publish' } });

  expect(screen.getByRole('button', { name: 'Publish' })).toBeInTheDocument();
});

it('shows a server validation error on its field', async () => {
  const consoleMock = mockActErrorsInConsole();
  renderDrawer({
    onSave: rejectWith('/name'),
    serverErrors: { '/name': { field: 'name', message: 'Name is taken.' } },
  });

  await userEvent.type(screen.getByLabelText(/name/i), 'Jane');
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(await screen.findByText('Name is taken.')).toBeVisible();
  expect(screen.queryByText(/Details not saved/)).not.toBeInTheDocument();
  consoleMock.mockRestore();
});

it('shows the error toast when no server error maps to a field', async () => {
  renderDrawer({ onSave: rejectWith('/other') });

  await userEvent.type(screen.getByLabelText(/name/i), 'Jane');
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(await screen.findByText(/Details not saved/)).toBeVisible();
});
