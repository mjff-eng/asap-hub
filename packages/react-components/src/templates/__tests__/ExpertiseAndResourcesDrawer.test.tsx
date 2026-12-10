import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import ExpertiseAndResourcesDrawer from '../ExpertiseAndResourcesDrawer';

const toTags = (names: string[]) => names.map((name) => ({ id: name, name }));

const props: ComponentProps<typeof ExpertiseAndResourcesDrawer> = {
  expertiseAndResourceDescription: 'My expertise',
  tags: toTags(['1', '2', '3', '4', '5']),
  suggestions: toTags(['1', '2', '3', '4', '5', '6']),
  backHref: '/overview',
};

const renderDrawer = async (overrides: Partial<typeof props> = {}) => {
  render(
    <MemoryRouter initialEntries={['/overview/edit']}>
      <Routes>
        <Route
          path="/overview/edit"
          element={<ExpertiseAndResourcesDrawer {...props} {...overrides} />}
        />
        <Route path="/overview" element={<p>Overview page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('dialog', { name: 'Expertise, resources and tags' });
};

const description = () =>
  screen.getByLabelText(/expertise and resources/i, { selector: 'textarea' });
const tagsInput = () => screen.getByLabelText(/tags\s*\(required\)/i);
const saveButton = () => screen.getByRole('button', { name: 'Save' });

it('renders the description and the selected tags', async () => {
  await renderDrawer();

  expect(description()).toHaveValue('My expertise');
  ['1', '2', '3', '4', '5'].forEach((name) =>
    expect(screen.getByText(name)).toBeVisible(),
  );
  expect(
    screen.getByRole('link', { name: 'Ask ASAP to add a new tag' }),
  ).toBeVisible();
});

it('starts empty when the user has no expertise or tags', async () => {
  render(
    <MemoryRouter>
      <ExpertiseAndResourcesDrawer suggestions={[]} backHref="/" />
    </MemoryRouter>,
  );

  expect(
    await screen.findByLabelText(/expertise and resources/i, {
      selector: 'textarea',
    }),
  ).toHaveValue('');
  expect(saveButton()).toBeDisabled();
});

it('requires the description and at least 5 tags', async () => {
  const onSave = jest.fn();
  await renderDrawer({ tags: toTags(['1', '2', '3', '4']), onSave });

  await userEvent.clear(description());
  await userEvent.click(saveButton());

  expect(
    await screen.findByText('Please add your expertise and resources.'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Please select at least 5 tags.'),
  ).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('shows the tags message when leaving the field with fewer than 5', async () => {
  await renderDrawer({ tags: toTags(['1', '2', '3', '4']) });

  await userEvent.click(tagsInput());
  await userEvent.click(description());

  expect(
    await screen.findByText('Please select at least 5 tags.'),
  ).toBeInTheDocument();
});

it('shows a message when no tag matches the search', async () => {
  await renderDrawer();

  await userEvent.type(tagsInput(), 'abc');

  expect(screen.getByText('Sorry, No current tags match "abc"')).toBeVisible();
});

it('saves the trimmed description with the selected tags and goes back', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.type(description(), ' and more ');
  await userEvent.type(tagsInput(), '6');
  await userEvent.tab();
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      expertiseAndResourceDescription: 'My expertise and more',
      tagIds: ['1', '2', '3', '4', '5', '6'],
    }),
  );
  expect(await screen.findByText('Overview page')).toBeInTheDocument();
});
