import { createUserResponse } from '@asap-hub/fixtures';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import PersonalInfoDrawer from '../PersonalInfoDrawer';

const user = createUserResponse();

const props: ComponentProps<typeof PersonalInfoDrawer> = {
  firstName: user.firstName,
  lastName: user.lastName,
  institution: 'Institution',
  jobTitle: 'Professor',
  country: 'Portugal',
  stateOrProvince: 'Lisbon',
  city: 'Lisbon',
  countrySuggestions: ['Portugal', 'Spain'],
  loadInstitutionOptions: () => Promise.resolve([]),
  backHref: '/about',
};

const renderDrawer = async (overrides: Partial<typeof props> = {}) => {
  render(
    <MemoryRouter initialEntries={['/about/edit']}>
      <Routes>
        <Route
          path="/about/edit"
          element={<PersonalInfoDrawer {...props} {...overrides} />}
        />
        <Route path="/about" element={<p>About page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByDisplayValue('Institution');
};

const saveButton = () => screen.getByRole('button', { name: /save/i });

it('renders the title and the Name, Role and Location sections', async () => {
  await renderDrawer();

  expect(
    screen.getByRole('dialog', { name: 'Main details' }),
  ).toBeInTheDocument();
  ['Name', 'Role', 'Location'].forEach((name) =>
    expect(screen.getByRole('heading', { name })).toBeVisible(),
  );
});

it('starts with empty fields when the user has no details yet', async () => {
  render(
    <MemoryRouter>
      <PersonalInfoDrawer
        countrySuggestions={[]}
        loadInstitutionOptions={() => Promise.resolve([])}
        backHref="/about"
      />
    </MemoryRouter>,
  );

  expect(await screen.findByLabelText(/^first name/i)).toHaveValue('');
  expect(screen.getByLabelText(/nickname/i)).toHaveValue('');
  expect(screen.getByLabelText(/city/i)).toHaveValue('');
  expect(saveButton()).toBeDisabled();
});

it('marks the required fields', async () => {
  await renderDrawer();

  [
    'First name',
    'Last name(s)',
    'Institution',
    'Position',
    'Country',
    'State/ Province',
    'City',
  ].forEach((title) =>
    expect(
      screen.getByText(title, { selector: 'strong' }).nextSibling?.textContent,
    ).toContain('required'),
  );
});

describe('the profile picture', () => {
  const avatarUrl = 'https://example.com/a.png';
  const file = new File(['avatar'], 'avatar.png', { type: 'image/png' });
  const fileInput = () =>
    screen.getByLabelText<HTMLInputElement>('Profile picture file');
  const avatar = () => screen.getByRole('img', { name: /profile picture/i });

  beforeEach(() => {
    URL.createObjectURL = jest.fn(() => 'blob:preview');
    URL.revokeObjectURL = jest.fn();
  });

  it('shows the initials and an upload button when there is no picture', async () => {
    await renderDrawer();

    expect(avatar()).toHaveTextContent(
      `${user.firstName[0]}${user.lastName[0]}`,
    );
    expect(
      screen.getByRole('button', { name: /upload picture/i }),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull();
  });

  it('shows the picture with Edit and Remove when there is one', async () => {
    await renderDrawer({ avatarUrl });

    expect(avatar()).toHaveStyle({ backgroundImage: `url("${avatarUrl}")` });
    expect(screen.getByRole('button', { name: /edit/i })).toBeVisible();
    expect(screen.getByRole('button', { name: /remove/i })).toBeVisible();
  });

  it('previews a chosen picture and uploads it only on save', async () => {
    const onImageSelect = jest.fn();
    const onSave = jest.fn();
    await renderDrawer({ onImageSelect, onSave });
    expect(saveButton()).toBeDisabled();

    await userEvent.upload(fileInput(), file);

    expect(avatar()).toHaveStyle({ backgroundImage: 'url("blob:preview")' });
    expect(screen.getByRole('button', { name: /edit/i })).toBeVisible();
    expect(onImageSelect).not.toHaveBeenCalled();

    await userEvent.click(saveButton());

    await waitFor(() => expect(onImageSelect).toHaveBeenCalledWith(file));
    expect(onSave).toHaveBeenCalledWith(
      expect.not.objectContaining({ picture: expect.anything() }),
    );
    expect(await screen.findByText('About page')).toBeInTheDocument();
  });

  it('removes the picture only on save', async () => {
    const onImageRemove = jest.fn();
    await renderDrawer({ avatarUrl, onImageRemove });

    await userEvent.click(screen.getByRole('button', { name: /remove/i }));

    expect(
      screen.getByRole('button', { name: /upload picture/i }),
    ).toBeVisible();
    expect(onImageRemove).not.toHaveBeenCalled();

    await userEvent.click(saveButton());

    await waitFor(() => expect(onImageRemove).toHaveBeenCalled());
  });

  it('has nothing to save after removing a picture that was just chosen', async () => {
    const onImageRemove = jest.fn();
    await renderDrawer({ onImageRemove });

    await userEvent.upload(fileInput(), file);
    await userEvent.click(screen.getByRole('button', { name: /remove/i }));

    expect(saveButton()).toBeDisabled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it('removes the saved picture when a replacement is chosen and then removed', async () => {
    const onImageSelect = jest.fn();
    const onImageRemove = jest.fn();
    await renderDrawer({ avatarUrl, onImageSelect, onImageRemove });

    await userEvent.upload(fileInput(), file);
    await userEvent.click(screen.getByRole('button', { name: /remove/i }));
    await userEvent.click(saveButton());

    await waitFor(() => expect(onImageRemove).toHaveBeenCalled());
    expect(onImageSelect).not.toHaveBeenCalled();
  });

  it('uses the edited name for the initials', async () => {
    await renderDrawer();

    await userEvent.clear(screen.getByLabelText(/^first name/i));
    await userEvent.type(screen.getByLabelText(/^first name/i), 'Zed');

    expect(avatar()).toHaveTextContent(`Z${user.lastName[0]}`);
  });

  it('asks before discarding a staged picture', async () => {
    await renderDrawer();
    await userEvent.upload(fileInput(), file);

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(
      screen.getByRole('alertdialog', { name: 'Discard changes?' }),
    ).toBeInTheDocument();
  });
});

it('enables Save only once something changed', async () => {
  await renderDrawer();
  expect(saveButton()).toBeDisabled();

  await userEvent.type(screen.getByDisplayValue(user.firstName), 'x');

  expect(saveButton()).toBeEnabled();
});

it('saves the trimmed values and goes back', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.type(screen.getByLabelText(/nickname/i), ' Nick ');
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: user.firstName,
        nickname: 'Nick',
        city: 'Lisbon',
      }),
    ),
  );
  expect(await screen.findByText('About page')).toBeInTheDocument();
});

it('saves every edited field', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.type(screen.getByLabelText(/middle name/i), 'M');
  await userEvent.type(screen.getByLabelText(/last name/i), 'L');
  await userEvent.click(screen.getByRole('combobox', { name: /degree/i }));
  await userEvent.click(screen.getByText('PhD'));
  await userEvent.type(screen.getByLabelText(/institution/i), ' X');
  await userEvent.type(screen.getByLabelText(/position/i), ' Y');
  await userEvent.type(
    screen.getByRole('combobox', { name: /country/i }),
    'Spa',
  );
  await userEvent.click(screen.getByText('Spain'));
  await userEvent.type(screen.getByLabelText(/state/i), ' S');
  await userEvent.type(screen.getByLabelText(/city/i), ' C');
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        middleName: 'M',
        lastName: `${user.lastName}L`,
        degree: 'PhD',
        institution: 'Institution X',
        jobTitle: 'Professor Y',
        country: 'Spain',
        stateOrProvince: 'Lisbon S',
        city: 'Lisbon C',
      }),
    ),
  );
});

it('shows the messages of empty required fields and does not save', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave, country: '' });

  await userEvent.clear(screen.getByLabelText(/^first name/i));
  await userEvent.clear(screen.getByLabelText(/last name/i));
  await userEvent.clear(screen.getByLabelText(/institution/i));
  await userEvent.clear(screen.getByLabelText(/position/i));
  await userEvent.clear(screen.getByLabelText(/state/i));
  await userEvent.clear(screen.getByLabelText(/city/i));
  await userEvent.click(saveButton());
  await screen.findByText('Please add your city.');

  [
    'Please add your first name.',
    'Please add your last name.',
    'Please add your institution.',
    'Please add your position.',
    'Please add your country.',
    'Please add your state or province.',
    'Please add your city.',
  ].forEach((message) => expect(screen.getByText(message)).toBeInTheDocument());
  expect(onSave).not.toHaveBeenCalled();
});

it('shows the message of an empty required field when leaving it', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.clear(screen.getByLabelText(/^first name/i));
  await userEvent.clear(screen.getByLabelText(/institution/i));
  await userEvent.tab();

  expect(
    await screen.findByText('Please add your first name.'),
  ).toBeInTheDocument();
  expect(screen.getByText('Please add your institution.')).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('says when no country matches', async () => {
  await renderDrawer();

  await userEvent.type(
    screen.getByRole('combobox', { name: /country/i }),
    'xx',
  );

  expect(screen.getByText('No countries match "xx"')).toBeVisible();
});

const notSaved = () =>
  screen.queryByText(/Check your internet connection and try again\./);

it('says when saving fails and lets the user try again', async () => {
  const onSave = jest
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(undefined);
  await renderDrawer({ onSave });

  await userEvent.type(screen.getByLabelText(/nickname/i), 'Nick');
  await userEvent.click(saveButton());

  expect(await screen.findByText('Details not saved.')).toBeVisible();
  expect(notSaved()).toBeVisible();
  expect(saveButton()).toBeEnabled();

  await userEvent.click(saveButton());

  expect(await screen.findByText('About page')).toBeVisible();
  expect(onSave).toHaveBeenCalledTimes(2);
});

it('dismisses the message that saving failed', async () => {
  const onSave = jest.fn().mockRejectedValue(new Error('offline'));
  await renderDrawer({ onSave });

  await userEvent.type(screen.getByLabelText(/nickname/i), 'Nick');
  await userEvent.click(saveButton());
  await screen.findByText('Details not saved.');

  await userEvent.click(
    screen.getByRole('button', { name: /dismiss message/i }),
  );

  expect(notSaved()).not.toBeInTheDocument();
  expect(saveButton()).toBeEnabled();
});

describe('closing', () => {
  it('goes back straight away when nothing changed', async () => {
    await renderDrawer();

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(await screen.findByText('About page')).toBeInTheDocument();
  });

  it('asks before discarding changes and stays when editing continues', async () => {
    await renderDrawer();
    await userEvent.type(screen.getByLabelText(/nickname/i), 'Nick');

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(
      screen.getByRole('alertdialog', { name: 'Discard changes?' }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Keep editing' }));

    expect(
      screen.queryByRole('alertdialog', { name: 'Discard changes?' }),
    ).not.toBeInTheDocument();
    expect(screen.getByDisplayValue('Nick')).toBeInTheDocument();
  });

  it('goes back when the changes are discarded', async () => {
    await renderDrawer();
    await userEvent.type(screen.getByLabelText(/nickname/i), 'Nick');

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(await screen.findByText('About page')).toBeInTheDocument();
  });

  it('cannot be closed while saving', async () => {
    await renderDrawer({ onSave: () => new Promise(() => {}) });
    await userEvent.type(screen.getByLabelText(/nickname/i), 'Nick');
    await userEvent.click(saveButton());

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(
      screen.queryByRole('alertdialog', { name: 'Discard changes?' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('About page')).not.toBeInTheDocument();
  });
});
