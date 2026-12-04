import { ComponentProps } from 'react';
import { render } from '@testing-library/react';

import SharedResearchPage from '../SharedResearchPage';

const props: ComponentProps<typeof SharedResearchPage> = {
  searchQuery: '',
  filters: new Set(),
};
it('renders the header', () => {
  const { getByRole } = render(<SharedResearchPage {...props} />);
  expect(getByRole('heading')).toBeVisible();
});

it('Passes query correctly', () => {
  const { getByRole } = render(
    <SharedResearchPage {...props} searchQuery={'test123'} />,
  );
  expect(getByRole('searchbox')).toHaveValue('test123');
});

it('renders the children', () => {
  const { getByText } = render(
    <SharedResearchPage {...props}>Content</SharedResearchPage>,
  );
  expect(getByText('Content')).toBeVisible();
});

it('renders the search inside the main content', () => {
  const { getByRole } = render(<SharedResearchPage {...props} />);
  expect(getByRole('main')).toContainElement(getByRole('searchbox'));
});
