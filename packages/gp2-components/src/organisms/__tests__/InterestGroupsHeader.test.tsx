import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InterestGroupsHeader from '../InterestGroupsHeader';

describe('InterestGroupsHeader', () => {
  it('renders the title and the description', () => {
    render(<InterestGroupsHeader />);

    expect(
      screen.getByRole('heading', { name: 'Interest Groups' }),
    ).toBeVisible();
    expect(
      screen.getByText(/Interest groups provide additional avenues/),
    ).toBeVisible();
  });

  it('keeps the explanation closed until Learn more is clicked', () => {
    render(<InterestGroupsHeader />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the explanation in a dialog named Learn more', async () => {
    render(<InterestGroupsHeader />);

    await userEvent.click(screen.getByRole('button', { name: 'Learn more' }));

    const dialog = screen.getByRole('dialog', { name: 'Learn more' });
    expect(dialog).toHaveTextContent(
      /GP2 Interest Groups provide a forum for intellectual exchange/,
    );
    expect(screen.queryByRole('heading', { name: 'Learn more' })).toBeNull();
  });

  it('closes the dialog with the Close button', async () => {
    render(<InterestGroupsHeader />);
    await userEvent.click(screen.getByRole('button', { name: 'Learn more' }));

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });
});
