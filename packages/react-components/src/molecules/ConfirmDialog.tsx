import { css } from '@emotion/react';
import { useEffect, useId, useRef } from 'react';

import { Button, Headline2, Paragraph } from '../atoms';
import { borderRadius } from '../card';
import { colour } from '../colors';
import { mediaBelow } from '../layout';
import { rem } from '../pixels';

const styles = {
  dialog: css({
    boxSizing: 'border-box',
    width: rem(555),
    maxWidth: '100%',
    padding: 0,
    border: 'none',
    borderRadius: rem(borderRadius),
    backgroundColor: colour.background.primary,
    color: 'inherit',

    '::backdrop': {
      backgroundColor: colour.neutral[900],
      opacity: 0.7,
    },

    [mediaBelow.tablet]: {
      width: '100%',
    },
  }),
  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(32),
    padding: rem(32),
  }),
  text: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
  buttons: css({
    display: 'flex',
    justifyContent: 'flex-end',
    gap: rem(16),

    [mediaBelow.tablet]: {
      flexDirection: 'column-reverse',
    },
  }),
};

type ConfirmDialogProps = {
  readonly open: boolean;
  readonly title: string;
  readonly description: string;
  readonly confirmText: string;
  readonly cancelText: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
};

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleID = useId();
  const descriptionID = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    // Handle Esc here so it never becomes a close request:
    // Browsers ignore preventDefault on a second cancel without user activation in between.
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onCancel();
  }

  function onCancelEvent(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onCancel();
  }

  function onClick(event: React.MouseEvent<HTMLDialogElement>) {
    // The content fills the dialog, so only backdrop clicks hit it directly.
    if (event.target === event.currentTarget) onCancel();
  }

  function onDialogClose() {
    // The browser closed it on its own, e.g. after repeated Esc.
    if (open) onCancel();
  }

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleID}
      aria-describedby={descriptionID}
      css={styles.dialog}
      onCancel={onCancelEvent}
      onClose={onDialogClose}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <div css={styles.content}>
        <div css={styles.text}>
          <Headline2 id={titleID} styleAsHeading={4}>
            {title}
          </Headline2>
          <div id={descriptionID}>
            <Paragraph noMargin>{description}</Paragraph>
          </div>
        </div>
        <div css={styles.buttons}>
          <Button noMargin onClick={onCancel}>
            {cancelText}
          </Button>
          <Button primary noMargin onClick={onConfirm}>
            {confirmText}
          </Button>
        </div>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
