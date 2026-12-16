import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes as RouterRoutes } from 'react-router';
import Routes from '../Routes';

jest.mock('../InterestGroupDirectory', () => ({
  __esModule: true,
  default: () => <div>Interest group directory</div>,
}));
jest.mock('../InterestGroupDetail', () => ({
  __esModule: true,
  default: () => <div>Interest group detail</div>,
}));

const renderRoutes = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <RouterRoutes>
        <Route path="/interest-groups/*" element={<Routes />} />
      </RouterRoutes>
    </MemoryRouter>,
  );

describe('Routes', () => {
  it('renders the interest groups page with the directory', async () => {
    renderRoutes('/interest-groups');

    expect(await screen.findByText('Interest group directory')).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Interest Groups' }),
    ).toBeVisible();
  });

  it('renders the interest group detail page', async () => {
    renderRoutes('/interest-groups/ig-1');

    expect(await screen.findByText('Interest group detail')).toBeVisible();
  });

  it('renders the interest group detail page for its tabs', async () => {
    renderRoutes('/interest-groups/ig-1/overview');

    expect(await screen.findByText('Interest group detail')).toBeVisible();
  });

  // Every path with an interest group id goes to the detail page, which
  // handles its unknown tabs. Only a path without an id reaches this route.
  it('renders the not found page for a path without an interest group id', () => {
    renderRoutes('/interest-groups//unknown');

    expect(screen.getByText(/can’t seem to find that page/i)).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: 'Interest Groups' }),
    ).not.toBeInTheDocument();
  });
});
