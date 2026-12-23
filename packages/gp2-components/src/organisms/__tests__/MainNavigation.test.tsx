import '@emotion/jest';
import { disable, enable } from '@asap-hub/flags';
import { colour } from '@asap-hub/react-components';
import { screen, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import MainNavigation from '../MainNavigation';

const laptopQuery = '(min-width: 64.0625em)';

const renderNavigation = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <MainNavigation />
    </MemoryRouter>,
  );

describe('MainNavigation', () => {
  describe('without the interest groups flag', () => {
    beforeEach(() => {
      disable('GP2_INTEREST_GROUPS');
    });

    it('renders the navigation items', () => {
      renderNavigation();
      expect(
        screen.getAllByRole('listitem').map(({ textContent }) => textContent),
      ).toEqual([
        expect.stringMatching(/people/i),
        expect.stringMatching(/working groups/i),
        expect.stringMatching(/projects/i),
        expect.stringMatching(/outputs/i),
        expect.stringMatching(/events/i),
        expect.stringMatching(/news/i),
        expect.stringMatching(/tags search/i),
      ]);
    });

    it('renders the items with icons', () => {
      renderNavigation();

      screen
        .getAllByRole('link', { name: /people$/i })
        .forEach((link) => expect(link.querySelector('svg')).not.toBeNull());
    });

    it('shows the tags search link in the menu only, below laptop', () => {
      renderNavigation();
      const [tagsSearch] = screen.getAllByRole('listitem').slice(-1);
      expect(tagsSearch).toHaveStyleRule('display', 'none', {
        media: '(min-width: 64.0625em)',
      });
    });

    it('links Groups straight to the working groups', () => {
      renderNavigation();

      const links = screen.getAllByRole('link', { name: /groups/i });
      expect(links.length).toBeGreaterThan(0);
      links.forEach((link) =>
        expect(link).toHaveAttribute('href', '/working-groups'),
      );
      expect(
        screen.queryByRole('button', { name: /groups/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: 'Interest Groups' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('with the interest groups flag', () => {
    beforeEach(() => {
      enable('GP2_INTEREST_GROUPS');
    });

    it('renders Groups as a collapsed menu button', () => {
      renderNavigation();

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      expect(
        screen.queryByRole('link', { name: 'Interest Groups' }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: 'Working Groups' }),
      ).not.toBeInTheDocument();
    });

    it('reveals the interest groups and working groups links on click', async () => {
      renderNavigation();

      const button = screen.getByRole('button', { name: 'Groups' });
      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(
        screen.getByRole('link', { name: 'Interest Groups' }),
      ).toHaveAttribute('href', '/interest-groups');
      expect(
        screen.getByRole('link', { name: 'Working Groups' }),
      ).toHaveAttribute('href', '/working-groups');
    });

    it('closes the menu when the button is clicked again', async () => {
      renderNavigation();

      const button = screen.getByRole('button', { name: 'Groups' });
      await userEvent.click(button);
      await userEvent.click(button);

      expect(
        screen.queryByRole('link', { name: 'Interest Groups' }),
      ).not.toBeInTheDocument();
    });

    it('closes the menu when clicking outside of it', async () => {
      renderNavigation();

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));
      await userEvent.click(document.body);

      expect(
        screen.queryByRole('link', { name: 'Interest Groups' }),
      ).not.toBeInTheDocument();
    });

    it('closes the menu after following a link', async () => {
      renderNavigation();

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));
      await userEvent.click(
        screen.getByRole('link', { name: 'Working Groups' }),
      );

      expect(
        screen.queryByRole('link', { name: 'Interest Groups' }),
      ).not.toBeInTheDocument();
    });

    it('closes the menu after following the link to the current page', async () => {
      renderNavigation('/interest-groups');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));
      await userEvent.click(
        screen.getByRole('link', { name: 'Interest Groups' }),
      );

      expect(
        screen.queryByRole('link', { name: 'Working Groups' }),
      ).not.toBeInTheDocument();
    });

    it('closes the menu on Escape', async () => {
      renderNavigation();

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));
      await userEvent.keyboard('{Escape}');

      expect(
        screen.queryByRole('link', { name: 'Interest Groups' }),
      ).not.toBeInTheDocument();
    });

    it('renders the items without icons', () => {
      renderNavigation();

      ['People', 'Projects', 'Outputs', 'Events', 'News'].forEach((name) =>
        screen
          .getAllByRole('link', { name })
          .forEach((link) => expect(link.querySelector('svg')).toBeNull()),
      );
    });

    it('lists Working Groups before Interest Groups', async () => {
      renderNavigation();

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(
        screen
          .getAllByRole('link', { name: /groups$/i })
          .map(({ textContent }) => textContent),
      ).toEqual(['Working Groups', 'Interest Groups']);
    });

    it('uses the brand text for the open Groups button from laptop up', async () => {
      renderNavigation('/projects');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveStyleRule(
        'color',
        colour.foreground.brand,
        { media: laptopQuery },
      );
    });

    it('does not select Groups below laptop when the menu is open', async () => {
      renderNavigation('/projects');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      const groups = screen.getByRole('button', { name: 'Groups' });
      expect(groups).not.toHaveStyleRule(
        'background-color',
        colour.background['color-brand'],
      );
      expect(groups).not.toHaveStyleRule('font-weight', '500');
      expect(groups).not.toHaveStyleRule('fill', colour.foreground.brand, {
        target: /svg>path/,
      });
    });

    it('uses the lighter blue for the open Groups button in the header', async () => {
      renderNavigation('/projects');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveStyleRule(
        'background-color',
        colour.background['hover-brand'],
        { media: '(min-width: 64.0625em)' },
      );
    });

    it.each(['/interest-groups', '/working-groups/operational'])(
      'highlights Groups on %s from laptop up only',
      (path) => {
        renderNavigation(path);
        const groups = screen.getByRole('button', { name: 'Groups' });

        expect(groups).toHaveStyleRule(
          'background-color',
          colour.background['color-brand'],
          { media: laptopQuery },
        );
        expect(groups).not.toHaveStyleRule(
          'background-color',
          colour.background['color-brand'],
        );
      },
    );

    it('uses the medium weight for the open Groups button from laptop up', async () => {
      renderNavigation('/projects');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveStyleRule(
        'font-weight',
        '500',
        { media: laptopQuery },
      );
    });

    it('points the Groups chevron down while the menu is closed and up while it is open', async () => {
      renderNavigation('/projects');
      const button = screen.getByRole('button', { name: 'Groups' });

      expect(button.querySelector('title')).toHaveTextContent('Chevron Down');

      await userEvent.click(button);

      expect(button.querySelector('title')).toHaveTextContent('Chevron Up');
    });

    it('colours the Groups chevron brand while the menu is open from laptop up', async () => {
      renderNavigation('/projects');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveStyleRule(
        'fill',
        colour.foreground.brand,
        { media: laptopQuery, target: /svg>path/ },
      );
    });

    it('uses the medium weight for Groups on a group page from laptop up', () => {
      renderNavigation('/working-groups');

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveStyleRule(
        'font-weight',
        '500',
        { media: laptopQuery },
      );
    });

    it('keeps Groups highlighted on hover on a group page', () => {
      renderNavigation('/working-groups');

      expect(screen.getByRole('button', { name: 'Groups' })).toHaveStyleRule(
        'background-color',
        colour.background['color-brand'],
        { media: laptopQuery, target: ':hover' },
      );
    });

    it('highlights only the current group in the open menu below laptop', async () => {
      renderNavigation('/working-groups');

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(
        screen.getByRole('button', { name: 'Groups' }),
      ).not.toHaveStyleRule(
        'background-color',
        colour.background['color-brand'],
      );
      expect(
        screen.getByRole('link', { name: 'Working Groups' }).firstChild,
      ).toHaveStyleRule('background-color', colour.background['color-brand']);
    });

    it('draws a line on the left of the open menu below laptop', async () => {
      renderNavigation();

      await userEvent.click(screen.getByRole('button', { name: 'Groups' }));

      expect(
        screen.getByRole('link', { name: 'Working Groups' }).closest('ul'),
      ).toHaveStyleRule('border-left', `1px solid ${colour.border.secondary}`, {
        media: 'not all and (min-width: 64.0625em)',
      });
    });

    it('does not highlight Groups on other pages', () => {
      renderNavigation('/projects');

      expect(
        screen.getByRole('button', { name: 'Groups' }),
      ).not.toHaveStyleRule(
        'background-color',
        colour.background['color-brand'],
      );
      expect(
        screen.getByRole('button', { name: 'Groups' }),
      ).not.toHaveStyleRule('font-weight', '500');
    });

    it('leaves the tags search link out of the menu', () => {
      renderNavigation();

      expect(
        screen.queryByRole('link', { name: /tags search/i }),
      ).not.toBeInTheDocument();
    });
  });
});
