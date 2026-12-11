import { css } from '@emotion/react';
import { ReactNode, useEffect, useId, useRef, useState } from 'react';

import { Button, Headline2 } from '../atoms';
import { colour } from '../colors';
import { chevronLeftIcon } from '../icons';
import { menuTransitionMs } from '../layout';
import { rem } from '../pixels';

const transition = `${menuTransitionMs}ms ease`;

const styles = {
  dialog: css({
    boxSizing: 'border-box',
    inset: '0 0 0 auto',
    width: rem(560),
    maxWidth: '100%',
    height: '100%',
    maxHeight: '100%',
    margin: 0,
    padding: 0,
    border: 'none',
    backgroundColor: colour.background.primary,
    color: 'inherit',

    transform: 'translateX(100%)',
    transition: `transform ${transition}`,

    '::backdrop': {
      backgroundColor: colour.neutral[900],
      opacity: 0,
      transition: `opacity ${transition}`,
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      '::backdrop': { transition: 'none' },
    },
  }),
  shown: css({
    transform: 'translateX(0)',
    '::backdrop': {
      opacity: 0.7,
    },
  }),
  container: css({
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  }),
  header: css({
    display: 'flex',
    alignItems: 'center',
    gap: rem(12),
    padding: rem(24),
  }),
  backButton: css({
    display: 'flex',
    flexShrink: 0,
    margin: 0,
    padding: 0,
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    svg: {
      width: rem(32),
      height: rem(32),
    },
  }),
  body: css({
    flexGrow: 1,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    padding: `0 ${rem(24)}`,
  }),
  footer: css({
    padding: rem(24),
  }),
};

export type DrawerAction = {
  readonly label: string;
  readonly onClick: () => void | Promise<void>;
  readonly enabled?: boolean;
  readonly loading?: boolean;
};

type DrawerProps = {
  readonly open: boolean;
  readonly title: string;
  readonly onClose: () => void;
  /** Called once the slide-out has finished, e.g. to navigate away. */
  readonly onCloseEnd?: () => void;
  readonly children: ReactNode;
} & (
  | { readonly action: DrawerAction; readonly footer?: never }
  | { readonly footer?: ReactNode; readonly action?: never }
);

const Drawer: React.FC<DrawerProps> = ({
  open,
  title,
  onClose,
  onCloseEnd,
  action,
  footer,
  children,
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const titleID = useId();
  // Read at close time so a new callback each render doesn't restart the effect.
  const onCloseEndRef = useRef(onCloseEnd);
  onCloseEndRef.current = onCloseEnd;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;

    if (open) {
      if (!dialog.open) dialog.showModal();
      // Wait a frame so the closed position is painted before sliding in.
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }

    setShown(false);
    if (!dialog.open) return undefined;
    // close() hides the dialog at once, so let the slide-out finish first.
    const timeout = setTimeout(() => {
      dialog.close();
      onCloseEndRef.current?.();
    }, menuTransitionMs);
    return () => clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    // Handle Esc here so it never becomes a close request:
    // Browsers ignore preventDefault on a second cancel without user activation in between.
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onClose();
  }

  function onCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    // Other close requests (e.g. Android back): go through the parent too.
    event.preventDefault();
    onClose();
  }

  function onClick(event: React.MouseEvent<HTMLDialogElement>) {
    // The content fills the dialog, so only backdrop clicks hit it directly.
    if (event.target === event.currentTarget) onClose();
  }

  function onDialogClose() {
    // The browser closed it on its own, e.g. after repeated Esc.
    if (open) onCloseEndRef.current?.();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleID}
      css={[styles.dialog, shown && styles.shown]}
      onCancel={onCancel}
      onClose={onDialogClose}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <div css={styles.container}>
        <header css={styles.header}>
          <button
            type="button"
            aria-label="Back"
            css={styles.backButton}
            onClick={onClose}
          >
            {chevronLeftIcon}
          </button>
          <Headline2 id={titleID} styleAsHeading={3}>
            {title}
          </Headline2>
        </header>
        <div css={styles.body}>{children}</div>
        {(action || footer) && (
          <footer css={styles.footer}>
            {action ? (
              <Button
                primary
                fullWidth
                noMargin
                loading={action.loading}
                onClick={action.onClick}
                enabled={(action.enabled ?? true) && !action.loading}
              >
                {action.label}
              </Button>
            ) : (
              footer
            )}
          </footer>
        )}
      </div>
    </dialog>
  );
};

export default Drawer;
