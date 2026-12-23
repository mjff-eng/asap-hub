import { mockScrollIntoView } from '@asap-hub/dom-test-utils';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import BiographyQuestionsDrawer from '../BiographyQuestionsDrawer';

const props: ComponentProps<typeof BiographyQuestionsDrawer> = {
  biography: 'My bio',
  questions: ['First?', 'Second?'],
  role: 'Grantee',
  backHref: '/about',
};

const renderDrawer = async (overrides: Partial<typeof props> = {}) => {
  render(
    <MemoryRouter initialEntries={['/about/edit']}>
      <Routes>
        <Route
          path="/about/edit"
          element={<BiographyQuestionsDrawer {...props} {...overrides} />}
        />
        <Route path="/about" element={<p>About page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('dialog', { name: 'Biography' });
};

const scrollIntoView = mockScrollIntoView();

const saveButton = () => screen.getByRole('button', { name: 'Save' });
const addButton = () => screen.getByRole('button', { name: /add question/i });
const question = (number: number) =>
  screen.getByLabelText(new RegExp(`open question ${number}`, 'i'));

it('renders the biography and the open questions with a count', async () => {
  await renderDrawer();

  expect(screen.getByLabelText(/biography details/i)).toHaveValue('My bio');
  expect(question(1)).toHaveValue('First?');
  expect(question(2)).toHaveValue('Second?');
  expect(
    screen.getByRole('heading', { name: 'Open Questions (2)' }),
  ).toBeVisible();
  expect(
    screen.queryByRole('button', { name: 'Remove question' }),
  ).not.toBeInTheDocument();
});

it('starts with an empty biography and two empty questions', async () => {
  render(
    <MemoryRouter>
      <BiographyQuestionsDrawer questions={[]} role="Grantee" backHref="/" />
    </MemoryRouter>,
  );

  expect(await screen.findByLabelText(/biography details/i)).toHaveValue('');
  expect(question(1)).toHaveValue('');
  expect(question(2)).toHaveValue('');
  expect(
    screen.getByRole('heading', { name: 'Open Questions (0)' }),
  ).toBeVisible();
  expect(saveButton()).toBeDisabled();
});

it('hides the open questions when asked to and saves only the biography', async () => {
  const onSave = jest.fn();
  await renderDrawer({ hideQuestions: true, questions: [], onSave });

  expect(
    screen.queryByRole('heading', { name: /open questions/i }),
  ).not.toBeInTheDocument();

  await userEvent.type(screen.getByLabelText(/biography details/i), '!');
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({ biography: 'My bio!' }),
  );
});

it('hides the open questions for staff and saves only the biography', async () => {
  const onSave = jest.fn();
  await renderDrawer({ role: 'Staff', onSave });

  expect(
    screen.queryByRole('heading', { name: /open questions/i }),
  ).not.toBeInTheDocument();

  await userEvent.type(screen.getByLabelText(/biography details/i), '!');
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({ biography: 'My bio!' }),
  );
});

it('shows the messages of the empty required fields and does not save', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.clear(screen.getByLabelText(/biography details/i));
  await userEvent.clear(question(1));
  await userEvent.clear(question(2));
  await userEvent.click(saveButton());

  expect(
    await screen.findByText('Please add your biography.'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Please add your first Open Question'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Please add your second Open Question'),
  ).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('adds up to four questions', async () => {
  await renderDrawer();

  await userEvent.click(addButton());
  await userEvent.click(addButton());

  expect(question(3)).toHaveValue('');
  expect(question(4)).toHaveValue('');
  expect(
    screen.getAllByRole('button', { name: 'Remove question' }),
  ).toHaveLength(2);
  expect(addButton()).toBeDisabled();
});

it('scrolls to an added question', async () => {
  await renderDrawer();

  await userEvent.click(addButton());

  expect(scrollIntoView).toHaveBeenCalledTimes(1);
  expect(scrollIntoView.mock.contexts[0]).toContainElement(question(3));
});

it('counts an added question once it is filled', async () => {
  await renderDrawer();

  await userEvent.click(addButton());
  await userEvent.type(question(3), 'Third?');

  expect(
    screen.getByRole('heading', { name: 'Open Questions (3)' }),
  ).toBeVisible();
});

it('asks to fill in or remove a question that was added empty', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.click(addButton());
  await userEvent.click(saveButton());

  expect(
    await screen.findByText('Please add this open question, or remove it'),
  ).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('removes a question and moves the next one up', async () => {
  const onSave = jest.fn();
  await renderDrawer({
    questions: ['First?', 'Second?', 'Third?', 'Fourth?'],
    onSave,
  });

  await userEvent.click(
    screen.getAllByRole('button', { name: 'Remove question' })[0]!,
  );

  expect(question(3)).toHaveValue('Fourth?');
  expect(screen.queryByLabelText(/open question 4/i)).not.toBeInTheDocument();

  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      biography: 'My bio',
      questions: ['First?', 'Second?', 'Fourth?'],
    }),
  );
});

it('saves the trimmed values and goes back', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.click(addButton());
  await userEvent.type(question(3), ' Third? ');
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      biography: 'My bio',
      questions: ['First?', 'Second?', 'Third?'],
    }),
  );
  expect(await screen.findByText('About page')).toBeInTheDocument();
});
