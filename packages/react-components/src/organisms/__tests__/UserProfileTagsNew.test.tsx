import { render, screen } from '@testing-library/react';
import { UserProfileContext } from '@asap-hub/react-context';

import UserProfileTagsNew from '../UserProfileTagsNew';

const tags = [
  { id: '1', name: 'Neurology' },
  { id: '2', name: 'Microscopy' },
];

const renderAsOwner = (ui: React.ReactElement) =>
  render(
    <UserProfileContext.Provider value={{ isOwnProfile: true }}>
      {ui}
    </UserProfileContext.Provider>,
  );

it('renders the tags', () => {
  render(<UserProfileTagsNew tags={tags} />);

  expect(screen.getByRole('heading', { name: 'Tags' })).toBeVisible();
  expect(screen.getByText('Neurology')).toBeVisible();
  expect(screen.getByText('Microscopy')).toBeVisible();
});

it('renders the edit link when an edit href is given', () => {
  render(<UserProfileTagsNew tags={tags} editHref="/edit" />);

  expect(screen.getByRole('link', { name: 'Edit tags' })).toHaveAttribute(
    'href',
    '/edit',
  );
});

it('does not render the edit link without an edit href', () => {
  render(<UserProfileTagsNew tags={tags} />);

  expect(
    screen.queryByRole('link', { name: 'Edit tags' }),
  ).not.toBeInTheDocument();
});

it('shows the owner an empty state with the edit link when there are no tags', () => {
  renderAsOwner(<UserProfileTagsNew tags={[]} editHref="/edit" />);

  expect(
    screen.getByText('Only you can see this until you add tags.'),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Edit tags' })).toHaveAttribute(
    'href',
    '/edit',
  );
});

it('renders nothing for other users when there are no tags', () => {
  const { container } = render(<UserProfileTagsNew tags={[]} />);

  expect(container).toBeEmptyDOMElement();
});
