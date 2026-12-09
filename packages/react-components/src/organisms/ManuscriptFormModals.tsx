import { css } from '@emotion/react';
import { useNavigate } from 'react-router';
import { Button, crossIcon, Headline3, Modal, Paragraph } from '..';
import { rem } from '../pixels';
import { mediaFrom } from '../layout';
import { useNavigationBlocker } from '../navigation';

type modal = 'submit' | 'cancel' | null;

const headerStyles = css({
  padding: 0,
  display: 'flex',
  flexDirection: 'row-reverse',
  justifyContent: 'space-between',
});

const controlsContainerStyles = css({
  display: 'flex',
  alignItems: 'flex-start',
});

const buttonContainerStyles = css({
  display: 'flex',
  flexDirection: 'column-reverse',
  gap: rem(24),
  paddingTop: rem(18),
  [mediaFrom.tablet]: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

const buttonStyles = css({
  display: 'flex',
  justifyContent: 'center',
});

type ManuscriptFormModalsProps = {
  modal: modal;
  setModal: (modal: modal) => void;
  handleSubmit: () => void;
  isEditMode?: boolean;
  isSubmitting: boolean;
};

const ManuscriptFormModals: React.FC<ManuscriptFormModalsProps> = ({
  modal,
  setModal,
  handleSubmit,
  isEditMode = false,
  isSubmitting,
}) => {
  const navigate = useNavigate();
  const { isBlocked, allowNextNavigation } = useNavigationBlocker();
  const clearModal = () => setModal(null);

  const handleCancelManuscriptSubmission = () => {
    clearModal();
    if (isBlocked) {
      allowNextNavigation();
    }
    void navigate(-1);
  };

  return modal ? (
    <Modal>
      {modal === 'submit' && (
        <>
          <header css={headerStyles}>
            <div css={controlsContainerStyles}>
              <Button small onClick={clearModal}>
                {crossIcon}
              </Button>
            </div>
            <Headline3 styleAsHeading={5}>Submit manuscript?</Headline3>
          </header>

          <Paragraph>
            Only the title, description, and contributor fields are editable
            after you click submit. If you need to edit another field, please
            email tech support. After the ASAP Open Science team sends you a
            compliance report, you can submit an updated version of your
            manuscript for compliance review.
          </Paragraph>
          <div css={buttonContainerStyles}>
            <div css={buttonStyles}>
              <Button noMargin onClick={clearModal}>
                Keep Editing
              </Button>
            </div>
            <div css={buttonStyles}>
              <Button
                primary
                noMargin
                enabled={!isSubmitting}
                loading={isSubmitting}
                preventDefault
                onClick={handleSubmit}
              >
                Submit Manuscript
              </Button>
            </div>
          </div>
        </>
      )}
      {modal === 'cancel' && (
        <>
          <header css={headerStyles}>
            <div css={controlsContainerStyles}>
              <Button small onClick={clearModal}>
                {crossIcon}
              </Button>
            </div>
            <Headline3 legacyMargin styleAsHeading={5}>
              Cancel manuscript {isEditMode ? 'edits' : 'submission'}?
            </Headline3>
          </header>

          <Paragraph>
            {isEditMode
              ? 'Cancelling now will result in the loss of all edited data and will exit you from the editing process.'
              : 'Cancelling now will result in the loss of all entered data and will exit you from the submission process.'}
          </Paragraph>
          <div css={buttonContainerStyles}>
            <div css={buttonStyles}>
              <Button noMargin onClick={clearModal}>
                Keep Editing
              </Button>
            </div>
            <div css={buttonStyles}>
              <Button
                warning
                noMargin
                onClick={handleCancelManuscriptSubmission}
              >
                {isEditMode
                  ? 'Cancel Manuscript Edits'
                  : 'Cancel Manuscript Submission'}
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  ) : (
    <></>
  );
};
export default ManuscriptFormModals;
