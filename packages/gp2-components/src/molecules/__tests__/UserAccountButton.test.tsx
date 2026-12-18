import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UserAccountButton from '../UserAccountButton';

describe('UserAccountButton', () => {
  it('shows the name and what the account panel holds', () => {
    render(
      <UserAccountButton firstName="John" lastName="Doe" onClick={jest.fn()} />,
    );
    const button = screen.getByRole('button', {
      name: /john doe.*profile, groups and projects/i,
    });
    expect(button).toBeVisible();
  });

  it('calls onClick when clicked', async () => {
    const onClick = jest.fn();
    render(
      <UserAccountButton firstName="John" lastName="Doe" onClick={onClick} />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
