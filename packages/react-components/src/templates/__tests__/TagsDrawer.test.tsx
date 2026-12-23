import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import TagsDrawer from '../TagsDrawer';

const toTags = (names: string[]) => names.map((name) => ({ id: name, name }));

const props: ComponentProps<typeof TagsDrawer> = {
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
          element={<TagsDrawer {...props} {...overrides} />}
        />
        <Route path="/overview" element={<p>Overview page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('dialog', { name: 'Tags' });
};

const tagsInput = () => screen.getByLabelText(/tags\s*\(required\)/i);
const saveButton = () => screen.getByRole('button', { name: 'Save' });

it('renders the selected tags', async () => {
  await renderDrawer();

  ['1', '2', '3', '4', '5'].forEach((name) =>
    expect(screen.getByText(name)).toBeVisible(),
  );
  expect(
    screen.getByRole('link', { name: 'Ask ASAP to add a new tag' }),
  ).toBeVisible();
});

it('does not ask for expertise and resources', async () => {
  await renderDrawer();

  expect(
    screen.queryByLabelText(/expertise and resources/i, {
      selector: 'textarea',
    }),
  ).not.toBeInTheDocument();
});

it('starts empty when the user has no tags', async () => {
  render(
    <MemoryRouter>
      <TagsDrawer suggestions={[]} backHref="/" />
    </MemoryRouter>,
  );

  await screen.findByRole('dialog', { name: 'Tags' });
  expect(saveButton()).toBeDisabled();
});

it('requires at least 5 tags', async () => {
  const onSave = jest.fn();
  await renderDrawer({ tags: toTags(['1', '2', '3', '4']), onSave });

  await userEvent.click(tagsInput());
  await userEvent.click(screen.getByText(/Add keywords related/));

  expect(
    await screen.findByText('Please select at least 5 tags.'),
  ).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('saves only the selected tags and goes back', async () => {
  const onSave = jest.fn();
  await renderDrawer({ onSave });

  await userEvent.type(tagsInput(), '6');
  await userEvent.tab();
  await userEvent.click(saveButton());

  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith({
      tagIds: ['1', '2', '3', '4', '5', '6'],
    }),
  );
  expect(await screen.findByText('Overview page')).toBeInTheDocument();
});
