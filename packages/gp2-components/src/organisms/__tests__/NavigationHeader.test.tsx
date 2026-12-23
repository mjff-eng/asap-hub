import '@emotion/jest';
import { disable, enable, reset } from '@asap-hub/flags';
import { colour } from '@asap-hub/react-components';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router';
import NavigationHeader from '../NavigationHeader';

describe('NavigationHeader', () => {
  afterEach(() => {
    reset();
  });

  const props: ComponentProps<typeof NavigationHeader> = {
    userId: '1',
    projects: [],
    workingGroups: [],
    menuShown: false,
    onToggleMenu: jest.fn(),
  };
  it('renders the gp2 logo', () => {
    render(
      <MemoryRouter>
        <NavigationHeader {...props} />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('link')[0]?.firstChild).toHaveTextContent(
      /GP2 Logo/,
    );
  });

  it('renders a menu button if menuShown prop is false', () => {
    render(
      <MemoryRouter>
        <NavigationHeader {...props} />
      </MemoryRouter>,
    );
    expect(screen.getByTitle(/menu/i)).toBeInTheDocument();
  });
  it('renders a close button if menuShown prop is true', () => {
    render(
      <MemoryRouter>
        <NavigationHeader {...props} menuShown={true} />
      </MemoryRouter>,
    );
    expect(screen.getByTitle(/close/i)).toBeInTheDocument();
  });
  it('calls onMenuToggle when the menu toggle button is clicked', async () => {
    const onMenuToggle = jest.fn();
    render(
      <MemoryRouter>
        <NavigationHeader {...props} onToggleMenu={onMenuToggle} />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByLabelText(/toggle menu/i));
    expect(onMenuToggle).toHaveBeenCalledTimes(1);
  });

  it('shows the 4px gradient bar from tablet up only', () => {
    const { container } = render(
      <MemoryRouter>
        <NavigationHeader {...props} />
      </MemoryRouter>,
    );
    const bar = container.querySelector('header > div:last-child');
    expect(bar).toHaveStyleRule('height', '0.25rem');
    expect(bar).toHaveStyleRule('display', 'none');
    expect(bar).toHaveStyleRule('display', 'block', {
      media: '(min-width: 40.0625em)',
    });
  });

  it('hides the tag search icon below laptop, where it is in the menu', () => {
    disable('GP2_INTEREST_GROUPS');
    const { container } = render(
      <MemoryRouter>
        <NavigationHeader {...props} />
      </MemoryRouter>,
    );
    const searchArea = container.querySelector(
      'header > div:first-child > div:last-child',
    );
    expect(searchArea).toHaveStyleRule('display', 'none', {
      media: 'not all and (min-width: 64.0625em)',
    });
  });

  it('keeps the previous colours of the menu and tag search icons', () => {
    disable('GP2_INTEREST_GROUPS');
    const { container } = render(
      <MemoryRouter>
        <NavigationHeader {...props} />
      </MemoryRouter>,
    );
    expect(
      screen.getByLabelText(/toggle menu/i).parentElement,
    ).not.toHaveStyleRule('stroke', colour.foreground.primary, {
      target: /svg\[stroke\]/,
    });
    expect(
      container.querySelector('header > div:first-child > div:last-child span'),
    ).not.toHaveStyleRule('fill', colour.foreground.primary, {
      target: 'svg',
    });
  });

  describe('with the interest groups flag', () => {
    beforeEach(() => {
      enable('GP2_INTEREST_GROUPS');
    });

    it('keeps the tag search icon in the header below laptop', () => {
      const { container } = render(
        <MemoryRouter>
          <NavigationHeader {...props} />
        </MemoryRouter>,
      );
      const searchArea = container.querySelector(
        'header > div:first-child > div:last-child',
      );
      expect(searchArea).not.toHaveStyleRule('display', 'none', {
        media: 'not all and (min-width: 64.0625em)',
      });
    });

    it.each([false, true])(
      'draws the menu icon in the primary colour when menuShown is %s',
      (menuShown) => {
        render(
          <MemoryRouter>
            <NavigationHeader {...props} menuShown={menuShown} />
          </MemoryRouter>,
        );
        expect(
          screen.getByLabelText(/toggle menu/i).parentElement,
        ).toHaveStyleRule('stroke', colour.foreground.primary, {
          target: /svg\[stroke\]/,
        });
      },
    );

    it('draws the tag search icon in the primary colour', () => {
      render(
        <MemoryRouter>
          <NavigationHeader {...props} />
        </MemoryRouter>,
      );
      expect(screen.getByTitle(/tag search/i).closest('span')).toHaveStyleRule(
        'fill',
        colour.foreground.primary,
        { target: 'svg' },
      );
    });

    it('centres the logo below laptop', () => {
      render(
        <MemoryRouter>
          <NavigationHeader {...props} />
        </MemoryRouter>,
      );
      const logoContainer = screen.getByTitle('GP2 Logo').closest('a')
        ?.parentElement?.parentElement;
      expect(logoContainer).toHaveStyleRule('left', '50%', {
        media: 'not all and (min-width: 64.0625em)',
      });
    });
  });
});
