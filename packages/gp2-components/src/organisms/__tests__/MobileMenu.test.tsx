import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { useCurrentUserGP2 } from '@asap-hub/react-context';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router';
import MobileMenu from '../MobileMenu';

jest.mock('@asap-hub/react-context', () => ({
  ...jest.requireActual('@asap-hub/react-context'),
  useCurrentUserGP2: jest.fn(),
}));

const mockUseCurrentUserGP2 = useCurrentUserGP2 as jest.MockedFunction<
  typeof useCurrentUserGP2
>;

const props: ComponentProps<typeof MobileMenu> = {
  menuShown: true,
  userId: 'user-1',
  projects: [],
  workingGroups: [],
  interestGroups: [],
  children: <nav aria-label="Main">Main navigation</nav>,
};

const renderMenu = (
  overrides: Partial<ComponentProps<typeof MobileMenu>> = {},
) =>
  render(<MobileMenu {...props} {...overrides} />, { wrapper: MemoryRouter });

const accountButton = () => screen.getByRole('button', { name: /john doe/i });

beforeEach(() => {
  mockUseCurrentUserGP2.mockReturnValue({
    ...gp2Fixtures.createAuthUser(),
    firstName: 'John',
    lastName: 'Doe',
  });
});

describe('MobileMenu', () => {
  it('renders the account row, the navigation and the footer links', () => {
    renderMenu();

    expect(accountButton()).toHaveTextContent('Profile, groups and projects');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeVisible();
    expect(screen.getByRole('link', { name: /terms of use$/i })).toBeVisible();
    expect(
      screen.getByRole('link', { name: /privacy notice$/i }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /sign out$/i })).toBeVisible();
  });

  it('replaces the menu with the account panel', async () => {
    renderMenu();

    await userEvent.click(accountButton());

    expect(screen.getByRole('link', { name: /my profile$/i })).toBeVisible();
    expect(
      screen.queryByRole('navigation', { name: 'Main' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /sign out$/i }),
    ).not.toBeInTheDocument();
  });

  it('goes back to the menu from the account panel', async () => {
    renderMenu();

    await userEvent.click(accountButton());
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeVisible();
  });

  it('moves the focus to the top of the menu when switching views', async () => {
    const { container } = renderMenu();

    await userEvent.click(accountButton());

    expect(container.firstChild).toHaveFocus();
  });

  it('shows the menu again after it closes', async () => {
    const { rerender } = renderMenu();

    await userEvent.click(accountButton());
    rerender(<MobileMenu {...props} menuShown={false} />);
    rerender(<MobileMenu {...props} menuShown />);

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeVisible();
  });
});
