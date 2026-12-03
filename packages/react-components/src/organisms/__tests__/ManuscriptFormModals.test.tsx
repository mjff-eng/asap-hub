import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import {
  NavigationBlockerProvider,
  useNavigationWarning,
} from '../../navigation';
import ManuscriptFormModals from '../ManuscriptFormModals';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router', () => {
  const actual = jest.requireActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('ManuscriptFormModals', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when modal is null', () => {
    const { container } = render(
      <MemoryRouter>
        <ManuscriptFormModals
          modal={null}
          setModal={jest.fn}
          handleSubmit={jest.fn}
          isSubmitting={false}
        />
      </MemoryRouter>,
    );
    expect(container.firstChild).toBeNull();
  });

  describe('submit modal', () => {
    it('renders submit modal with correct content', () => {
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'submit'}
            setModal={jest.fn}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      expect(
        screen.getByRole('heading', { name: /Submit manuscript\?/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          /Only the title, description, and contributor fields are editable/i,
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Submit Manuscript/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Keep Editing/i }),
      ).toBeInTheDocument();
    });

    it('calls handleSubmit when submit button is clicked', async () => {
      const handleSubmit = jest.fn();
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'submit'}
            setModal={jest.fn}
            handleSubmit={handleSubmit}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      await user.click(
        screen.getByRole('button', { name: /Submit Manuscript/i }),
      );
      expect(handleSubmit).toHaveBeenCalled();
    });

    it('disables submit button when isSubmitting is true', () => {
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'submit'}
            setModal={jest.fn}
            handleSubmit={jest.fn}
            isSubmitting={true}
          />
        </MemoryRouter>,
      );
      const submitButton = screen.getByRole('button', {
        name: /Submit Manuscript/i,
      });
      expect(submitButton).toBeDisabled();
    });

    it('shows loading animation when isSubmitting is true', () => {
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'submit'}
            setModal={jest.fn}
            handleSubmit={jest.fn}
            isSubmitting={true}
          />
        </MemoryRouter>,
      );
      const submitButton = screen.getByRole('button', {
        name: /Submit Manuscript/i,
      });
      expect(submitButton).toBeDisabled();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('calls setModal with null when close button is clicked', async () => {
      const setModal = jest.fn();
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'submit'}
            setModal={setModal}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      // Find the close button in the header (it's the button with crossIcon)
      const headerElement = screen
        .getByRole('heading', { name: /Submit manuscript\?/i })
        .closest('header');
      const closeButton = within(headerElement!).getByRole('button');
      await user.click(closeButton);
      expect(setModal).toHaveBeenCalledWith(null);
    });

    it('calls setModal with null when Keep Editing button is clicked', async () => {
      const setModal = jest.fn();
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'submit'}
            setModal={setModal}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      await user.click(screen.getByRole('button', { name: /Keep Editing/i }));
      expect(setModal).toHaveBeenCalledWith(null);
    });
  });

  describe('cancel modal', () => {
    it('renders default cancellation title and description', () => {
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'cancel'}
            setModal={jest.fn}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      expect(
        screen.getByRole('heading', { name: /Cancel manuscript submission/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Cancelling now will result in the loss of all entered data and will exit you from the submission process.',
        ),
      ).toBeInTheDocument();
    });

    it('renders edit cancellation title and description when isEditMode is true', () => {
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'cancel'}
            setModal={jest.fn}
            handleSubmit={jest.fn}
            isEditMode
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      expect(
        screen.getByRole('heading', { name: /Cancel manuscript edits/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Cancelling now will result in the loss of all edited data and will exit you from the editing process.',
        ),
      ).toBeInTheDocument();
    });

    it('calls setModal with null and navigates back when cancel button is clicked', async () => {
      const setModal = jest.fn();
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'cancel'}
            setModal={setModal}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      await user.click(
        screen.getByRole('button', { name: /Cancel Manuscript Submission/i }),
      );
      expect(setModal).toHaveBeenCalledWith(null);
      expect(mockNavigate).toHaveBeenCalledWith(-1);
    });

    it('shows correct cancel button text when isEditMode is true', () => {
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'cancel'}
            setModal={jest.fn}
            handleSubmit={jest.fn}
            isEditMode
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      expect(
        screen.getByRole('button', { name: /Cancel Manuscript Edits/i }),
      ).toBeInTheDocument();
    });

    it('calls setModal with null when close button is clicked in cancel modal', async () => {
      const setModal = jest.fn();
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'cancel'}
            setModal={setModal}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      // Find the close button in the header (it's the button with crossIcon)
      const headerElement = screen
        .getByRole('heading', { name: /Cancel manuscript/i })
        .closest('header');
      const closeButton = within(headerElement!).getByRole('button');
      await user.click(closeButton);
      expect(setModal).toHaveBeenCalledWith(null);
    });

    it('calls setModal with null when Keep Editing button is clicked in cancel modal', async () => {
      const setModal = jest.fn();
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <ManuscriptFormModals
            modal={'cancel'}
            setModal={setModal}
            handleSubmit={jest.fn}
            isSubmitting={false}
          />
        </MemoryRouter>,
      );
      await user.click(screen.getByRole('button', { name: /Keep Editing/i }));
      expect(setModal).toHaveBeenCalledWith(null);
    });

    describe('when the form has unsaved changes', () => {
      let confirmSpy: jest.SpyInstance;
      let goSpy: jest.SpyInstance;
      let pushStateSpy: jest.SpyInstance;
      beforeEach(() => {
        confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
        goSpy = jest.spyOn(window.history, 'go').mockImplementation(() => {});
        pushStateSpy = jest
          .spyOn(window.history, 'pushState')
          .mockImplementation(() => {});
      });
      afterEach(() => {
        confirmSpy.mockRestore();
        goSpy.mockRestore();
        pushStateSpy.mockRestore();
      });

      const DirtyForm = () => {
        useNavigationWarning({ shouldBlock: true });
        return null;
      };

      it('leaves without asking a second time once the user confirms', async () => {
        const user = userEvent.setup();
        render(
          <MemoryRouter>
            <NavigationBlockerProvider>
              <DirtyForm />
              <ManuscriptFormModals
                modal={'cancel'}
                setModal={jest.fn()}
                handleSubmit={jest.fn}
                isSubmitting={false}
              />
            </NavigationBlockerProvider>
          </MemoryRouter>,
        );

        await user.click(
          screen.getByRole('button', { name: /Cancel Manuscript Submission/i }),
        );
        expect(mockNavigate).toHaveBeenCalledWith(-1);

        // The browser back that navigate(-1) does onto the form's guard entry
        window.dispatchEvent(new PopStateEvent('popstate'));
        expect(confirmSpy).not.toHaveBeenCalled();
        expect(goSpy).toHaveBeenCalledWith(-2);
      });
    });
  });
});
