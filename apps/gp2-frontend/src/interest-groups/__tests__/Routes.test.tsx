import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes as RouterRoutes } from 'react-router';
import Routes from '../Routes';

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
  it('renders the interest groups page', () => {
    renderRoutes('/interest-groups');

    expect(
      screen.getByRole('heading', { name: 'Interest Groups' }),
    ).toBeVisible();
  });

  it('renders the interest group detail page', async () => {
    renderRoutes('/interest-groups/ig-1');

    expect(await screen.findByText('Interest group detail')).toBeVisible();
  });

  it('renders the not found page for an unknown path', () => {
    renderRoutes('/interest-groups/unknown/path');

    expect(screen.getByText(/can’t seem to find that page/i)).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: 'Interest Groups' }),
    ).not.toBeInTheDocument();
  });
});
