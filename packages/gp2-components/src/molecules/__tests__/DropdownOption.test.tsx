import { colour } from '@asap-hub/react-components';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import DropdownOption from '../DropdownOption';

describe('DropdownOption', () => {
  it('renders a link to the given href', () => {
    render(
      <MemoryRouter>
        <DropdownOption href="/working-groups">Working Groups</DropdownOption>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: 'Working Groups' }),
    ).toHaveAttribute('href', '/working-groups');
  });

  it('highlights the option of the current page', () => {
    render(
      <MemoryRouter initialEntries={['/working-groups']}>
        <DropdownOption href="/working-groups">Working Groups</DropdownOption>
      </MemoryRouter>,
    );
    expect(screen.getByText('Working Groups').parentElement).toHaveStyleRule(
      'background-color',
      colour.background['color-brand'],
    );
  });

  it('does not highlight the option of another page', () => {
    render(
      <MemoryRouter initialEntries={['/interest-groups']}>
        <DropdownOption href="/working-groups">Working Groups</DropdownOption>
      </MemoryRouter>,
    );
    expect(
      screen.getByText('Working Groups').parentElement,
    ).not.toHaveStyleRule('background-color', colour.background['color-brand']);
  });

  it('shows the icon before the label', () => {
    render(
      <MemoryRouter>
        <DropdownOption
          href="/working-groups"
          icon={<svg data-testid="option-icon" />}
        >
          Working Groups
        </DropdownOption>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: 'Working Groups' }),
    ).toContainElement(screen.getByTestId('option-icon'));
  });

  it('uses the grey hover of the design', () => {
    render(
      <MemoryRouter initialEntries={['/interest-groups']}>
        <DropdownOption href="/working-groups">Working Groups</DropdownOption>
      </MemoryRouter>,
    );
    expect(screen.getByText('Working Groups').parentElement).toHaveStyleRule(
      'background-color',
      colour.background.hover,
      { target: ':hover' },
    );
  });
});
