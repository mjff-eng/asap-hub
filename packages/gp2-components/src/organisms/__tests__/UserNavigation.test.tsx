import '@emotion/jest';
import { disable, enable, reset } from '@asap-hub/flags';
import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { colour, pixels } from '@asap-hub/react-components';
import { useCurrentUserGP2 } from '@asap-hub/react-context';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router';
import UserNavigation from '../UserNavigation';

jest.mock('@asap-hub/react-context', () => ({
  ...jest.requireActual('@asap-hub/react-context'),
  useCurrentUserGP2: jest.fn(),
}));

const { rem } = pixels;

const mockUseCurrentUserGP2 = useCurrentUserGP2 as jest.MockedFunction<
  typeof useCurrentUserGP2
>;

const props: ComponentProps<typeof UserNavigation> = {
  userId: '1',
  projects: [],
  workingGroups: [],
};

const renderNavigation = () =>
  render(
    <MemoryRouter>
      <UserNavigation {...props} />
    </MemoryRouter>,
  );

beforeEach(() => {
  mockUseCurrentUserGP2.mockReturnValue({
    ...gp2Fixtures.createAuthUser(),
    firstName: 'John',
    lastName: 'Doe',
  });
});

afterEach(() => {
  reset();
});

describe('UserNavigation without the interest groups flag', () => {
  beforeEach(() => {
    disable('GP2_INTEREST_GROUPS');
  });

  it('opens user menu when clicked', async () => {
    renderNavigation();

    await userEvent.click(screen.getByLabelText(/toggle.+user menu/i));

    expect(screen.getByRole('link', { name: /log out$/i })).toBeVisible();
  });

  it('does not show the user name', () => {
    renderNavigation();

    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
  });

  it('keeps the previous chevron', () => {
    renderNavigation();

    expect(
      screen.getByLabelText(/toggle.+user menu/i).querySelector('polyline'),
    ).not.toBeNull();
  });
});

describe('UserNavigation with the interest groups flag', () => {
  beforeEach(() => {
    enable('GP2_INTEREST_GROUPS');
  });

  it('shows the user name next to the avatar', () => {
    renderNavigation();

    expect(screen.getByText('John Doe')).toBeVisible();
  });

  it('points the chevron of the design down while the menu is closed and up while it is open', async () => {
    renderNavigation();
    const button = screen.getByLabelText(/toggle.+user menu/i);

    expect(button.querySelector('polyline')).toBeNull();
    expect(button.querySelector('title')).toHaveTextContent('Chevron Down');

    await userEvent.click(button);

    expect(button.querySelector('polyline')).toBeNull();
    expect(button.querySelector('title')).toHaveTextContent('Chevron Up');
  });

  it('opens the new user menu when clicked', async () => {
    renderNavigation();

    await userEvent.click(screen.getByLabelText(/toggle.+user menu/i));

    expect(screen.getByRole('link', { name: /sign out$/i })).toBeVisible();
  });

  it('draws the menu with the design border and corners', async () => {
    renderNavigation();

    await userEvent.click(screen.getByLabelText(/toggle.+user menu/i));

    const menu = screen.getByRole('navigation');
    expect(menu).toHaveStyleRule(
      'border',
      `1px solid ${colour.border.button.secondary.hover}`,
    );
    expect(menu).toHaveStyleRule('border-radius', rem(4));
  });

  it('scrolls inside the menu when it is taller than the screen', async () => {
    renderNavigation();

    await userEvent.click(screen.getByLabelText(/toggle.+user menu/i));

    const menu = screen.getByRole('navigation');
    expect(menu).toHaveStyleRule('max-height', `calc(100vh - ${rem(96)})`);
    expect(menu).toHaveStyleRule('overflow-y', 'auto');
  });
});
