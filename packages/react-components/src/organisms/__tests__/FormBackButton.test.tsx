import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';

import { Anchor } from '../../atoms';
import {
  NavigationBlockerProvider,
  useNavigationWarning,
} from '../../navigation';
import FormBackButton from '../FormBackButton';

const LocationDisplay = () => (
  <>
    <div data-testid="location">{useLocation().pathname}</div>
    <div data-testid="navigation-type">{useNavigationType()}</div>
  </>
);

const DirtyForm = () => {
  const { blockedNavigate } = useNavigationWarning({ shouldBlock: true });
  return <button onClick={() => blockedNavigate('/cancelled')}>Cancel</button>;
};

const renderWithRouter = (
  ui: ReactNode,
  initialEntries = ['/previous', '/form'],
) =>
  render(
    <MemoryRouter
      initialEntries={initialEntries}
      initialIndex={initialEntries.length - 1}
    >
      <NavigationBlockerProvider>
        {ui}
        <LocationDisplay />
      </NavigationBlockerProvider>
    </MemoryRouter>,
  );

let confirmSpy: jest.SpyInstance;
let goSpy: jest.SpyInstance;
beforeEach(() => {
  confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
  jest.spyOn(window.history, 'pushState').mockImplementation(() => {});
  goSpy = jest.spyOn(window.history, 'go').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  window.history.replaceState(null, '');
});

it('goes back to the previous page', async () => {
  renderWithRouter(<FormBackButton />);
  await userEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByTestId('location')).toHaveTextContent('/previous');
});

it('goes to the dashboard when the form was opened from its URL', async () => {
  renderWithRouter(<FormBackButton />, ['/form']);
  await userEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  expect(screen.getByTestId('navigation-type')).toHaveTextContent('PUSH');
});

it('goes to the dashboard when the sign-in redirect replaced the form URL', async () => {
  // What React Router leaves on the first entry after a replace
  window.history.replaceState({ idx: 0 }, '');
  renderWithRouter(<FormBackButton />);
  await userEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
});

describe('with unsaved changes', () => {
  const renderDirty = (initialEntries?: string[]) =>
    renderWithRouter(
      <>
        <DirtyForm />
        <FormBackButton />
      </>,
      initialEntries,
    );

  it('asks to discard them in a dialog without a close button', async () => {
    renderDirty();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(
      screen.getByRole('heading', { name: 'Discard changes?' }),
    ).toBeVisible();
    expect(
      screen.getByText("All the information you've entered will be lost."),
    ).toBeVisible();
    expect(screen.queryByTitle('Close')).not.toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/form');
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('stays on the form when the user keeps editing', async () => {
    renderDirty();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep editing' }));

    expect(
      screen.queryByRole('heading', { name: 'Discard changes?' }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/form');
  });

  it('goes back without the native confirm when the user discards them', async () => {
    renderDirty();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/previous');
    // The browser back that leaves the form's guard entry
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(goSpy).toHaveBeenCalledWith(-2);
  });

  it('asks with the same dialog on browser back, and leaves on discard', async () => {
    renderDirty();
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(
      screen.getByRole('heading', { name: 'Discard changes?' }),
    ).toBeVisible();
    expect(confirmSpy).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/previous');
  });

  it('closes the dialog on discard, so a double click leaves only once', async () => {
    renderDirty(['/first', '/previous', '/form']);
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await userEvent.dblClick(screen.getByRole('button', { name: 'Discard' }));

    expect(
      screen.queryByRole('heading', { name: 'Discard changes?' }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/previous');
  });

  describe('when the user leaves through a link', () => {
    const renderWithLink = () =>
      renderWithRouter(
        <>
          <DirtyForm />
          <FormBackButton />
          <Anchor href="/elsewhere">Elsewhere</Anchor>
        </>,
      );

    it('asks with the same dialog, and follows the link on discard', async () => {
      renderWithLink();
      await userEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));

      expect(
        screen.getByRole('heading', { name: 'Discard changes?' }),
      ).toBeVisible();
      expect(screen.getByTestId('location')).toHaveTextContent('/form');
      expect(confirmSpy).not.toHaveBeenCalled();

      await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
      expect(screen.getByTestId('location')).toHaveTextContent('/elsewhere');
      expect(confirmSpy).not.toHaveBeenCalled();
    });

    it('stays on the form when the user keeps editing, and asks again next time', async () => {
      renderWithLink();
      await userEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));
      await userEvent.click(
        screen.getByRole('button', { name: 'Keep editing' }),
      );

      expect(screen.getByTestId('location')).toHaveTextContent('/form');

      await userEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));
      expect(
        screen.getByRole('heading', { name: 'Discard changes?' }),
      ).toBeVisible();
    });
  });

  it("asks with the same dialog when the form's Cancel is used, and leaves on discard", async () => {
    renderDirty();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.getByRole('heading', { name: 'Discard changes?' }),
    ).toBeVisible();
    expect(confirmSpy).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/cancelled');
  });

  it('goes to the dashboard and keeps guarding later browser backs when the form was opened from its URL', async () => {
    renderDirty(['/form']);
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
    expect(screen.getByTestId('navigation-type')).toHaveTextContent('REPLACE');
    // A later browser back still asks, so no allowed navigation was left over
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(
      screen.getByRole('heading', { name: 'Discard changes?' }),
    ).toBeVisible();
  });
});
