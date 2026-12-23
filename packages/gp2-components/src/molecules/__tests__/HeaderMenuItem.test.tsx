import { colour, pixels } from '@asap-hub/react-components';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import HeaderMenuItem from '../HeaderMenuItem';

const { rem } = pixels;

describe('HeaderMenuItem', () => {
  it('renders a link to the given href', () => {
    render(
      <MemoryRouter>
        <HeaderMenuItem href="/projects">Projects</HeaderMenuItem>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/projects',
    );
  });

  it('highlights the item of the current page with rounded corners', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <HeaderMenuItem href="/projects">Projects</HeaderMenuItem>
      </MemoryRouter>,
    );
    const item = screen.getByText('Projects');
    expect(item).toHaveStyleRule(
      'background-color',
      colour.background['color-brand'],
    );
    expect(item).toHaveStyleRule('border-radius', rem(4));
  });

  it('uses the medium weight for the item of the current page', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <HeaderMenuItem href="/projects">Projects</HeaderMenuItem>
      </MemoryRouter>,
    );
    expect(screen.getByText('Projects')).toHaveStyleRule('font-weight', '500', {
      target: '.active>',
    });
  });
});
