import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import TagsPage from '../TagsPage';

const props: ComponentProps<typeof TagsPage> = {
  tags: [],
  setTags: jest.fn(),
  filterOptions: [],
};

it('renders the header', () => {
  render(<TagsPage {...props} />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Tags Search',
  );
});

it('displays supplied tag', () => {
  render(<TagsPage {...props} tags={['key']} />);
  expect(screen.getByText('key')).toBeVisible();
});

it("shows the no results found message when there aren't any tags", async () => {
  const loadTags = jest.fn().mockResolvedValue([]);
  render(<TagsPage {...props} loadTags={loadTags} />);
  await userEvent.type(screen.getByRole('combobox'), 'foo');
  await waitFor(() =>
    expect(screen.getByText('No results found')).toBeVisible(),
  );
  expect(loadTags).toHaveBeenCalled();
});

it('will call set tags when a tag has been selected', async () => {
  const loadTags = jest
    .fn()
    .mockResolvedValue([{ label: 'foo', value: 'foo' }]);
  const setTags = jest.fn();
  render(<TagsPage {...props} loadTags={loadTags} setTags={setTags} />);
  await userEvent.type(screen.getByRole('combobox'), "doesn't matter");
  await waitFor(() => expect(screen.getByText('foo')).toBeVisible());
  await userEvent.click(screen.getByText('foo'));
  expect(setTags).toHaveBeenCalledWith(['foo']);
});

it('renders the children', () => {
  render(<TagsPage {...props}>Test</TagsPage>);
  expect(screen.getByText('Test')).toBeVisible();
});

it('renders the search inside the main content', () => {
  render(<TagsPage {...props} />);
  expect(screen.getByRole('main')).toContainElement(screen.getByRole('search'));
});
