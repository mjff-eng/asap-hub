import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import RoleDrawer from '../RoleDrawer';

const props: ComponentProps<typeof RoleDrawer> = {
  researchInterests: 'My interests',
  responsibilities: 'My responsibilities',
  reachOut: 'My reach out',
  role: 'Grantee',
  firstName: 'Jane',
  backHref: '/overview',
};

const renderDrawer = async (overrides: Partial<typeof props> = {}) => {
  render(
    <MemoryRouter initialEntries={['/overview/edit']}>
      <Routes>
        <Route
          path="/overview/edit"
          element={<RoleDrawer {...props} {...overrides} />}
        />
        <Route path="/overview" element={<p>Overview page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('dialog', { name: 'Roles' });
};

const saveButton = () => screen.getByRole('button', { name: 'Save' });

it('renders the research interests and responsibilities for non-staff', async () => {
  await renderDrawer();

  expect(screen.getByLabelText(/main research interests/i)).toHaveValue(
    'My interests',
  );
  expect(screen.getByLabelText(/responsibilities/i)).toHaveValue(
    'My responsibilities',
  );
  expect(screen.queryByLabelText(/reach out/i)).not.toBeInTheDocument();
});

it('renders the responsibilities and reach out for staff', async () => {
  await renderDrawer({ role: 'Staff' });

  expect(
    screen.queryByLabelText(/main research interests/i),
  ).not.toBeInTheDocument();
  expect(screen.getByLabelText(/responsibilities/i)).toHaveValue(
    'My responsibilities',
  );
  expect(screen.getByLabelText(/reach out to jane if/i)).toHaveValue(
    'My reach out',
  );
});

it('starts empty when the user has no role details', async () => {
  render(
    <MemoryRouter>
      <RoleDrawer role="Grantee" firstName="Jane" backHref="/" />
    </MemoryRouter>,
  );

  expect(await screen.findByLabelText(/main research interests/i)).toHaveValue(
    '',
  );
  expect(screen.getByLabelText(/responsibilities/i)).toHaveValue('');
  expect(saveButton()).toBeDisabled();
});

it('shows the messages of the empty required fields and does not save', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.clear(screen.getByLabelText(/main research interests/i));
  await userEvent.clear(screen.getByLabelText(/responsibilities/i));
  await userEvent.click(saveButton());

  expect(
    await screen.findByText('Please add your main research interest.'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Please add your responsibilities.'),
  ).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('lets staff save without a reach out', async () => {
  const onSave = jest.fn();
  await renderDrawer({ role: 'Staff', reachOut: '', onSave });

  await userEvent.type(screen.getByLabelText(/responsibilities/i), '!');
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      researchInterests: 'My interests',
      responsibilities: 'My responsibilities!',
      reachOut: '',
    }),
  );
});

it('saves the trimmed values and goes back', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.type(
    screen.getByLabelText(/main research interests/i),
    ' and more ',
  );
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      researchInterests: 'My interests and more',
      responsibilities: 'My responsibilities',
      reachOut: 'My reach out',
    }),
  );
  expect(await screen.findByText('Overview page')).toBeInTheDocument();
});
