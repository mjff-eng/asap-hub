import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CopyEmailButton from '../CopyEmailButton';

describe('CopyEmailButton', () => {
  it('copies the email to the clipboard', async () => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn() } });
    render(<CopyEmailButton email="contact@example.com" />);

    await userEvent.click(screen.getByRole('button', { name: /copy/i }));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      'contact@example.com',
    );
  });
});
