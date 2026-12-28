import { mockScrollIntoView } from '@asap-hub/dom-test-utils';
import { ServerValidationError } from '@asap-hub/model';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { Controller } from 'react-hook-form';
import { MemoryRouter } from 'react-router';

import { LabeledTextField } from '../../molecules';
import { mockActErrorsInConsole } from '../../test-utils';
import EditDrawer from '../EditDrawer';

type Values = { name: string; city: string };

const mockScroll = mockScrollIntoView();

const renderDrawer = (
  props: Partial<ComponentProps<typeof EditDrawer<Values>>> = {},
) =>
  render(
    <MemoryRouter>
      <EditDrawer<Values>
        title="Details"
        backHref="/back"
        defaultValues={{ name: '', city: '' }}
        onSave={jest.fn()}
        {...props}
      >
        {({ control }) => (
          <>
            <Controller
              name="name"
              control={control}
              rules={{ maxLength: { value: 10, message: 'Name is too long.' } }}
              render={({ field, fieldState }) => (
                <LabeledTextField
                  title="Name"
                  value={field.value}
                  onChange={field.onChange}
                  customValidationMessage={fieldState.error?.message}
                />
              )}
            />
            <Controller
              name="city"
              control={control}
              rules={{ maxLength: { value: 10, message: 'City is too long.' } }}
              render={({ field, fieldState }) => (
                <LabeledTextField
                  title="City"
                  value={field.value}
                  onChange={field.onChange}
                  customValidationMessage={fieldState.error?.message}
                />
              )}
            />
          </>
        )}
      </EditDrawer>
    </MemoryRouter>,
  );

const saveButton = () => screen.getByRole('button', { name: 'Save' });
const save = () => userEvent.click(saveButton());
const field = (label: 'name' | 'city') =>
  screen.getByLabelText(new RegExp(label, 'i'));

const fillInvalid = (label: 'name' | 'city') =>
  userEvent.type(field(label), 'a very long value');
const saveAndFail = async () => {
  await save();
  await screen.findByRole('alert');
};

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

  expect(saveButton()).toBeInTheDocument();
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

  await userEvent.type(field('name'), 'Jane');
  await save();

  expect(await screen.findByText('Name is taken.')).toBeVisible();
  expect(screen.queryByText(/Details not saved/)).not.toBeInTheDocument();
  consoleMock.mockRestore();
});

it('shows the error toast when no server error maps to a field', async () => {
  renderDrawer({ onSave: rejectWith('/other') });

  await userEvent.type(field('name'), 'Jane');
  await save();

  expect(await screen.findByText(/Details not saved/)).toBeVisible();
});

describe('when Save is pressed with invalid fields', () => {
  it('says how many fields need fixing', async () => {
    const onSave = jest.fn();
    renderDrawer({ onSave });

    await fillInvalid('name');
    await fillInvalid('city');
    await save();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '2 fields need fixing before you can save.',
    );
    expect(onSave).not.toHaveBeenCalled();
    expect(saveButton()).toBeEnabled();
  });

  it('counts down as fields are fixed and goes away with the last one', async () => {
    renderDrawer();

    await fillInvalid('name');
    await fillInvalid('city');
    await saveAndFail();

    await userEvent.clear(field('name'));
    expect(screen.getByRole('alert')).toHaveTextContent(
      '1 field needs fixing before you can save.',
    );

    await userEvent.clear(field('city'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('scrolls to the first field that is still invalid', async () => {
    renderDrawer();

    await fillInvalid('name');
    await fillInvalid('city');
    await saveAndFail();

    expect(mockScroll.mock.contexts).toEqual([field('name')]);

    await userEvent.clear(field('name'));
    await save();

    expect(mockScroll.mock.contexts).toEqual([field('name'), field('city')]);
  });

  describe('the Save button', () => {
    const animate = jest.fn();
    beforeEach(() => {
      animate.mockClear();
      Element.prototype.animate = animate;
    });
    afterEach(() => {
      // @ts-expect-error animate is not optional but jsdom does not have it
      delete Element.prototype.animate;
      // @ts-expect-error matchMedia is not optional but jsdom does not have it
      delete window.matchMedia;
    });

    it('shakes on every failed save', async () => {
      renderDrawer();

      await fillInvalid('name');
      await saveAndFail();
      await save();

      expect(animate).toHaveBeenCalledTimes(2);
      expect(animate).toHaveBeenLastCalledWith(expect.any(Array), 360);
    });

    it('does not shake when the user prefers reduced motion', async () => {
      window.matchMedia = jest.fn().mockReturnValue({ matches: true });
      renderDrawer();

      await fillInvalid('name');
      await saveAndFail();

      expect(animate).not.toHaveBeenCalled();
    });

    it('does not shake when the save fails on the network', async () => {
      renderDrawer({ onSave: () => Promise.reject(new Error('offline')) });

      await userEvent.type(field('name'), 'Jane');
      await save();
      await screen.findByText(/Details not saved/);

      expect(animate).not.toHaveBeenCalled();
      expect(mockScroll).not.toHaveBeenCalled();
    });
  });
});

it('counts a server validation error as a field to fix', async () => {
  const consoleMock = mockActErrorsInConsole();
  renderDrawer({
    onSave: rejectWith('/name'),
    serverErrors: { '/name': { field: 'name', message: 'Name is taken.' } },
  });

  await userEvent.type(field('name'), 'Jane');
  await save();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    '1 field needs fixing before you can save.',
  );
  expect(mockScroll.mock.contexts).toEqual([field('name')]);
  consoleMock.mockRestore();
});

it('replaces the network message with the field message on the next save', async () => {
  const onSave = jest.fn().mockRejectedValue(new Error('offline'));
  renderDrawer({ onSave });

  await userEvent.type(field('name'), 'Jane');
  await save();
  await screen.findByText(/Details not saved/);

  await userEvent.type(field('name'), ' with a long name');
  await save();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    '1 field needs fixing before you can save.',
  );
});
