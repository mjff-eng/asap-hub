import { mockScrollIntoView } from '@asap-hub/dom-test-utils';
import { ServerValidationError, UserResponse } from '@asap-hub/model';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import { mockActErrorsInConsole } from '../../test-utils';
import ContactInfoDrawer from '../ContactInfoDrawer';
import { invalidEmailMessage } from '../ContactInfoModal';

const social: UserResponse['social'] = {
  orcid: '0000-0001-2345-6789',
  website1: 'https://example.com',
  googleScholar: 'scholarId',
  github: 'jane',
};

const props: ComponentProps<typeof ContactInfoDrawer> = {
  fallbackEmail: 'login@example.com',
  backHref: '/about',
  social,
};

const renderDrawer = (overrides: Partial<typeof props> = {}) =>
  render(
    <MemoryRouter initialEntries={['/about/edit']}>
      <Routes>
        <Route
          path="/about/edit"
          element={<ContactInfoDrawer {...props} {...overrides} />}
        />
        <Route path="/about" element={<p>About page</p>} />
      </Routes>
    </MemoryRouter>,
  );

// TextField sets its message in an effect after the async save, outside act.
let consoleMock: jest.SpyInstance;
beforeEach(() => {
  consoleMock = mockActErrorsInConsole();
});
afterEach(() => consoleMock.mockRestore());
const scrollIntoView = mockScrollIntoView();

const saveButton = () => screen.getByRole('button', { name: /save/i });
const pill = (name: string) =>
  screen.getByRole('button', { name: new RegExp(`${name}$`) });
const queryPill = (name: string) =>
  screen.queryByRole('button', { name: new RegExp(`${name}$`) });
const removeButtons = () =>
  screen.getAllByRole('button', { name: 'Remove profile' });
const profileField = (title: string) =>
  screen.getByRole('textbox', { name: new RegExp(`^${title}\\b`) });

it('renders the sections with a count of filled fields', () => {
  renderDrawer();

  expect(
    screen.getByRole('heading', { name: 'Email addresses' }),
  ).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Websites (1)' })).toBeVisible();
  expect(
    screen.getByRole('heading', { name: 'Research networks (2)' }),
  ).toBeVisible();
  expect(
    screen.getByRole('heading', { name: 'Social networks (1)' }),
  ).toBeVisible();
});

it('starts empty when the user has no contact details', () => {
  renderDrawer({ social: undefined });

  expect(screen.getByRole('heading', { name: 'Websites (0)' })).toBeVisible();
  expect(
    screen.getByRole('heading', { name: 'Research networks (0)' }),
  ).toBeVisible();
  expect(screen.getByPlaceholderText('Add a different email')).toHaveValue('');
  expect(
    screen.queryByRole('button', { name: 'Remove profile' }),
  ).not.toBeInTheDocument();
});

it('shows the login email the network uses by default', () => {
  renderDrawer();

  expect(screen.getByText('login@example.com')).toBeVisible();
});

it('shows ORCID as read-only with a link to request a change', () => {
  renderDrawer();

  expect(screen.getByDisplayValue(social.orcid!)).toBeDisabled();
  expect(screen.getByTitle('Lock Icon')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'contact ASAP' })).toBeVisible();
});

it('opens the profiles that have a value and offers the rest as pills', () => {
  renderDrawer();

  expect(
    screen.getByDisplayValue(
      'https://scholar.google.com/citations?user=scholarId',
    ),
  ).toBeVisible();
  expect(screen.getByDisplayValue('https://github.com/jane')).toBeVisible();
  expect(queryPill('Google Scholar')).not.toBeInTheDocument();
  expect(pill('ResearchGate')).toBeVisible();
  expect(pill('ResearcherID')).toBeVisible();
  expect(pill('Bluesky')).toBeVisible();
  expect(pill('LinkedIn')).toBeVisible();
  expect(pill('X')).toBeVisible();
});

it('adds a profile from its pill and counts it once filled', async () => {
  renderDrawer();

  await userEvent.click(pill('Bluesky'));

  expect(queryPill('Bluesky')).not.toBeInTheDocument();
  const field = screen.getByPlaceholderText(
    'https://bsky.app/profile/yourprofilename',
  );
  expect(
    screen.getByRole('heading', { name: 'Social networks (1)' }),
  ).toBeVisible();

  await userEvent.type(field, 'https://bsky.app/profile/jane.bsky.social');

  expect(
    screen.getByRole('heading', { name: 'Social networks (2)' }),
  ).toBeVisible();
});

it('asks to fill in or remove a profile that was added empty', async () => {
  const onSave = jest.fn();
  renderDrawer({ onSave });

  await userEvent.type(
    screen.getByPlaceholderText('Add a personal email'),
    'jane@gmail.com',
  );
  await userEvent.click(pill('LinkedIn'));
  await userEvent.click(saveButton());

  expect(
    await screen.findByText(
      'Please enter your LinkedIn profile URL, or remove this profile.',
    ),
  ).toBeVisible();
  expect(onSave).not.toHaveBeenCalled();
});

it('scrolls to a profile or website once it is added', async () => {
  renderDrawer();

  await userEvent.click(pill('Bluesky'));
  await userEvent.click(screen.getByRole('button', { name: /add website/i }));

  expect(scrollIntoView).toHaveBeenCalledTimes(2);
  expect(scrollIntoView.mock.contexts[0]).toContainElement(
    profileField('Bluesky'),
  );
  expect(scrollIntoView.mock.contexts[1]).toContainElement(
    screen.getAllByPlaceholderText('https://example.com')[1]!,
  );
});

it('checks the format of the Researcher ID', async () => {
  renderDrawer();

  await userEvent.click(pill('ResearcherID'));
  await userEvent.type(screen.getByPlaceholderText('A-1234-2015'), 'nope');
  await userEvent.click(saveButton());

  expect(
    await screen.findByText('Please enter a valid Researcher ID'),
  ).toBeVisible();
});

it.each(['A-1234-2015', '123456'])(
  'accepts the Researcher ID %s',
  async (researcherId) => {
    const onSave = jest.fn();
    renderDrawer({ onSave });

    await userEvent.click(pill('ResearcherID'));
    await userEvent.type(
      screen.getByPlaceholderText('A-1234-2015'),
      researcherId,
    );
    await userEvent.click(saveButton());

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          social: expect.objectContaining({ researcherId }),
        }),
      ),
    );
  },
);

it.each`
  profile             | title               | value
  ${'Google Scholar'} | ${'Google Scholar'} | ${'https://scholar.google.com/citations?user='}
  ${'ResearchGate'}   | ${'Research Gate'}  | ${'https://www.github.com/profile/jane'}
  ${'Bluesky'}        | ${'Bluesky'}        | ${'jane.bsky.social'}
  ${'GitHub'}         | ${'GitHub'}         | ${'random text'}
  ${'LinkedIn'}       | ${'LinkedIn'}       | ${'https://www.linkedin.com/'}
  ${'X'}              | ${'X'}              | ${'https://facebook.com/jane'}
`(
  'asks for a valid $title profile URL instead of $value',
  async ({ profile, title, value }) => {
    const onSave = jest.fn();
    renderDrawer({ social: undefined, onSave });

    await userEvent.click(pill(profile));
    await userEvent.click(profileField(title));
    await userEvent.paste(value);
    await userEvent.click(saveButton());

    expect(
      await screen.findByText(`Please enter a valid ${title} profile URL.`),
    ).toBeVisible();
    expect(onSave).not.toHaveBeenCalled();
  },
);

it.each`
  profile             | title               | value                                                       | saved
  ${'Google Scholar'} | ${'Google Scholar'} | ${'https://scholar.google.co.uk/citations?hl=en&user=jane'} | ${{ googleScholar: 'https://scholar.google.co.uk/citations?hl=en&user=jane' }}
  ${'ResearchGate'}   | ${'Research Gate'}  | ${'https://www.researchgate.net/profile/Jane_Doe'}          | ${{ researchGate: 'Jane_Doe' }}
  ${'LinkedIn'}       | ${'LinkedIn'}       | ${'https://www.linkedin.com/company/acme'}                  | ${{ linkedIn: 'https://www.linkedin.com/company/acme' }}
  ${'X'}              | ${'X'}              | ${'https://x.com/jane'}                                     | ${{ twitter: 'https://x.com/jane' }}
`(
  'accepts the $title profile URL $value',
  async ({ profile, title, value, saved }) => {
    const onSave = jest.fn();
    renderDrawer({ social: undefined, onSave });

    await userEvent.click(pill(profile));
    await userEvent.click(profileField(title));
    await userEvent.paste(value);
    await userEvent.click(saveButton());

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ social: expect.objectContaining(saved) }),
      ),
    );
  },
);

it('removes a profile, brings its pill back and saves it as empty', async () => {
  const onSave = jest.fn();
  renderDrawer({ onSave });

  const [, githubRemove] = removeButtons();
  await userEvent.click(githubRemove!);

  expect(
    screen.queryByDisplayValue('https://github.com/jane'),
  ).not.toBeInTheDocument();
  expect(pill('GitHub')).toBeVisible();
  expect(
    screen.getByRole('heading', { name: 'Social networks (0)' }),
  ).toBeVisible();

  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        social: expect.objectContaining({
          github: undefined,
          googleScholar: 'scholarId',
        }),
      }),
    ),
  );
});

it('adds a second website', async () => {
  renderDrawer();

  await userEvent.click(screen.getByRole('button', { name: /add website/i }));

  expect(screen.getByText('Website 2')).toBeVisible();
  expect(
    screen.queryByRole('button', { name: /add website/i }),
  ).not.toBeInTheDocument();

  await userEvent.type(
    screen.getAllByPlaceholderText('https://example.com')[1]!,
    'https://second.example.com',
  );

  expect(screen.getByRole('heading', { name: 'Websites (2)' })).toBeVisible();
});

it('shows the second website when it already has a value', () => {
  renderDrawer({ social: { ...social, website2: 'https://two.example.com' } });

  expect(screen.getByDisplayValue('https://two.example.com')).toBeVisible();
  expect(
    screen.queryByRole('button', { name: /add website/i }),
  ).not.toBeInTheDocument();
});

it('only lets the second website be removed', async () => {
  renderDrawer();

  expect(
    screen.queryByRole('button', { name: 'Remove website' }),
  ).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /add website/i }));

  expect(
    screen.getAllByRole('button', { name: 'Remove website' }),
  ).toHaveLength(1);
});

it('removes the second website, brings back the add button and saves it as empty', async () => {
  const onSave = jest.fn();
  renderDrawer({
    social: { ...social, website2: 'https://two.example.com' },
    onSave,
  });

  await userEvent.click(screen.getByRole('button', { name: 'Remove website' }));

  expect(screen.queryByText('Website 2')).not.toBeInTheDocument();
  expect(
    screen.queryByDisplayValue('https://two.example.com'),
  ).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /add website/i })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Websites (1)' })).toBeVisible();

  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        social: expect.objectContaining({
          website1: 'https://example.com',
          website2: undefined,
        }),
      }),
    ),
  );
});

it('checks the format of websites and emails', async () => {
  renderDrawer();

  await userEvent.clear(screen.getByDisplayValue('https://example.com'));
  await userEvent.type(
    screen.getAllByPlaceholderText('https://example.com')[0]!,
    'not a url',
  );
  await userEvent.type(
    screen.getByPlaceholderText('Add a different email'),
    'test@test',
  );
  await userEvent.click(saveButton());

  expect(
    await screen.findByText('Please enter a valid URL, starting with http://'),
  ).toBeVisible();
  expect(screen.getByText(invalidEmailMessage)).toBeVisible();
});

it('saves the contact details and goes back', async () => {
  const onSave = jest.fn();
  renderDrawer({ onSave });

  await userEvent.type(
    screen.getByPlaceholderText('Add a personal email'),
    'jane@gmail.com',
  );
  await userEvent.click(pill('X'));
  await userEvent.type(
    screen.getByPlaceholderText('https://twitter.com/yourprofilename'),
    'https://twitter.com/janex',
  );
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      contactEmail: '',
      personalEmail: 'jane@gmail.com',
      social: {
        twitter: 'janex',
        blueSky: undefined,
        researcherId: undefined,
        researchGate: undefined,
        github: 'jane',
        googleScholar: 'scholarId',
        linkedIn: undefined,
        website1: 'https://example.com',
        website2: undefined,
      },
    }),
  );
  expect(await screen.findByText('About page')).toBeInTheDocument();
});

it('saves the profiles left empty as undefined', async () => {
  const onSave = jest.fn();
  renderDrawer({ social: undefined, onSave });

  await userEvent.type(
    screen.getByPlaceholderText('Add a personal email'),
    'jane@gmail.com',
  );
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      contactEmail: '',
      personalEmail: 'jane@gmail.com',
      social: {
        twitter: undefined,
        blueSky: undefined,
        researcherId: undefined,
        researchGate: undefined,
        github: undefined,
        googleScholar: undefined,
        linkedIn: undefined,
        website1: undefined,
        website2: undefined,
      },
    }),
  );
});

it('shows an email the server rejects on its field', async () => {
  renderDrawer({
    onSave: () =>
      Promise.reject(
        new ServerValidationError([
          {
            instancePath: '/personalEmail',
            keyword: 'pattern',
            params: {},
            schemaPath: '#/properties/personalEmail/pattern',
          },
        ]),
      ),
  });

  await userEvent.type(
    screen.getByPlaceholderText('Add a personal email'),
    'jane@gmail.com',
  );
  await userEvent.click(saveButton());

  expect(await screen.findByText(invalidEmailMessage)).toBeVisible();
  expect(screen.queryByText(/Details not saved/)).not.toBeInTheDocument();
});

it('stops counting an invalid profile once it is removed', async () => {
  renderDrawer({ social: undefined });

  await userEvent.click(pill('Google Scholar'));
  await userEvent.type(profileField('Google Scholar'), 'not a url');
  await userEvent.click(saveButton());
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '1 field needs fixing before you can save.',
  );

  await userEvent.click(screen.getByRole('button', { name: 'Remove profile' }));

  await waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  );
});

it('stops counting an invalid second website once it is removed', async () => {
  renderDrawer();

  await userEvent.click(screen.getByRole('button', { name: /add website/i }));
  await userEvent.type(screen.getByLabelText(/website 2/i), 'not a url');
  await userEvent.click(saveButton());
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '1 field needs fixing before you can save.',
  );

  await userEvent.click(screen.getByRole('button', { name: 'Remove website' }));

  await waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  );
});
