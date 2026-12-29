import { disable, enable, reset } from '@asap-hub/flags';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter, useNavigate } from 'react-router';
import Layout from '../Layout';

describe('Layout', () => {
  const props: Omit<ComponentProps<typeof Layout>, 'children'> = {
    userId: '1',
    projects: [],
    workingGroups: [],
  };
  it('renders the header', async () => {
    render(
      <MemoryRouter>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('banner')).toBeVisible();
    });
  });
  it('renders the content', () => {
    render(
      <MemoryRouter>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );
    expect(screen.getByText('Content')).toBeVisible();
  });

  it('fills the viewport so dropdowns on short pages are not cut off', () => {
    render(
      <MemoryRouter>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );
    const main = screen.getByRole('main');
    expect(main.closest('article')).toHaveStyle({ minHeight: '100vh' });
    expect(main.parentElement).toHaveStyle({ flexGrow: '1' });
  });

  it('renders and toggles the open and close menu button', async () => {
    render(
      <MemoryRouter>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );
    expect(screen.queryByTitle(/close/i)).not.toBeInTheDocument();
    expect(screen.getByTitle(/menu/i)).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/toggle menu/i));
    expect(screen.getByTitle(/close/i)).toBeInTheDocument();
    expect(screen.queryByTitle(/menu/i)).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/toggle menu/i));
    expect(screen.queryByTitle(/close/i)).not.toBeInTheDocument();
    expect(screen.getByTitle(/menu/i)).toBeInTheDocument();
  });

  it('closes the drawer when clicking the overlay', async () => {
    render(
      <MemoryRouter>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByLabelText(/toggle menu/i));

    await userEvent.click(screen.getByLabelText(/close/i));
    expect(screen.getByLabelText(/close/i)).not.toBeVisible();
  });

  it('closes the drawer on navigation', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByLabelText(/toggle menu/i));
    await waitFor(() => {
      expect(screen.getByLabelText(/close/i)).toBeVisible();
    });

    await userEvent.click(
      screen.getAllByText(/people/i, { selector: 'nav *' })[0]!,
    );
    await waitFor(() => {
      expect(screen.getByLabelText(/close/i)).not.toBeVisible();
    });
  });

  it('scrolls to top between page navigations', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Layout {...props}>Content</Layout>
      </MemoryRouter>,
    );

    await userEvent.click(
      screen.getAllByText(/people/i, { selector: 'nav *' })[0]!,
    );
    expect(screen.getByRole('main').scrollTo).toHaveBeenCalled();
  });

  describe('navigating to or from an edit modal', () => {
    const overview = '/users/1/overview';

    const NavigateTo = ({ to }: { to: string }) => {
      const navigate = useNavigate();
      return <button onClick={() => navigate(to)}>Navigate</button>;
    };

    const navigate = async (from: string, to: string) => {
      render(
        <MemoryRouter initialEntries={[from]}>
          <Layout {...props}>
            <NavigateTo to={to} />
          </Layout>
        </MemoryRouter>,
      );
      const { scrollTo } = screen.getByRole('main');
      jest.mocked(scrollTo).mockClear();
      await userEvent.click(screen.getByRole('button', { name: 'Navigate' }));
      return scrollTo;
    };

    it('keeps the scroll position when opening the modal', async () => {
      expect(
        await navigate(overview, `${overview}/edit-key-info`),
      ).not.toHaveBeenCalled();
    });

    it('keeps the scroll position when closing the modal', async () => {
      expect(
        await navigate(`${overview}/edit-key-info`, overview),
      ).not.toHaveBeenCalled();
    });

    it('scrolls to top when opening a full-page edit', async () => {
      expect(
        await navigate('/outputs/1', '/outputs/1/edit'),
      ).toHaveBeenCalledWith(0, 0);
    });
  });

  describe('without the interest groups flag', () => {
    beforeEach(() => {
      disable('GP2_INTEREST_GROUPS');
    });

    afterEach(() => {
      reset();
    });

    it('renders the user menu below the navigation', async () => {
      render(
        <MemoryRouter>
          <Layout {...props}>Content</Layout>
        </MemoryRouter>,
      );
      await userEvent.click(screen.getByLabelText(/toggle menu/i));

      expect(
        await screen.findAllByRole('link', { name: /log out$/i }),
      ).not.toHaveLength(0);
      expect(
        screen.queryByRole('button', { name: /profile, groups and projects/i }),
      ).not.toBeInTheDocument();
    });
  });

  describe('with the interest groups flag', () => {
    beforeEach(() => {
      enable('GP2_INTEREST_GROUPS');
    });

    afterEach(() => {
      reset();
    });

    it('opens the account panel from the menu', async () => {
      render(
        <MemoryRouter>
          <Layout {...props}>Content</Layout>
        </MemoryRouter>,
      );
      await userEvent.click(screen.getByLabelText(/toggle menu/i));

      await userEvent.click(
        screen.getByRole('button', { name: /profile, groups and projects/i }),
      );

      expect(screen.getByRole('button', { name: 'Menu' })).toBeVisible();
    });

    it('goes back to the main menu after the menu is closed', async () => {
      render(
        <MemoryRouter>
          <Layout {...props}>Content</Layout>
        </MemoryRouter>,
      );
      await userEvent.click(screen.getByLabelText(/toggle menu/i));
      await userEvent.click(
        screen.getByRole('button', { name: /profile, groups and projects/i }),
      );

      await userEvent.click(screen.getByLabelText(/toggle menu/i));
      await userEvent.click(screen.getByLabelText(/toggle menu/i));

      expect(
        screen.getByRole('button', { name: /profile, groups and projects/i }),
      ).toBeVisible();
    });
  });
});
