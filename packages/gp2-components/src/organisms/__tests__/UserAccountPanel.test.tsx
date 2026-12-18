import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import UserAccountPanel from '../UserAccountPanel';

const renderPanel = (onBack = jest.fn()) =>
  render(
    <MemoryRouter>
      <UserAccountPanel
        userId="user-1"
        workingGroups={[]}
        interestGroups={[]}
        projects={[]}
        onBack={onBack}
      />
    </MemoryRouter>,
  );

describe('UserAccountPanel', () => {
  it('renders the account links', () => {
    renderPanel();
    expect(screen.getByRole('link', { name: /my profile/i })).toBeVisible();
  });

  it('goes back to the menu', async () => {
    const onBack = jest.fn();
    renderPanel(onBack);
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
