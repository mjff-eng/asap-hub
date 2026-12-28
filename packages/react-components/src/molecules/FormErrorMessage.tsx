import { css } from '@emotion/react';
import { ReactNode } from 'react';

import { casTextStyles } from '../cas-tokens.generated';
import { colour } from '../colors';
import { CircleAlertIcon, crossIcon } from '../icons';
import { rem } from '../pixels';
import { textStyle } from '../text';

const styles = {
  container: css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: rem(12),
    padding: rem(16),
    borderRadius: rem(8),
    backgroundColor: colour.background.error,
    color: colour.foreground.error,
    ...textStyle(casTextStyles.body.regular),
  }),
  icon: css({
    display: 'flex',
    flexShrink: 0,
  }),
  message: css({
    flexGrow: 1,
    minWidth: 0,
  }),
  title: css({
    display: 'block',
    ...textStyle(casTextStyles.body.bold),
  }),
  dismiss: css({
    display: 'flex',
    flexShrink: 0,
    margin: 0,
    padding: 0,
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    svg: { stroke: 'currentColor' },
    color: 'inherit',
  }),
};

type FormErrorMessageProps = {
  readonly title?: string;
  readonly icon?: ReactNode;
  readonly onDismiss?: () => void;
  readonly children: ReactNode;
};

const FormErrorMessage: React.FC<FormErrorMessageProps> = ({
  title,
  icon = <CircleAlertIcon />,
  onDismiss,
  children,
}) => (
  <div role="alert" css={styles.container}>
    <span css={styles.icon}>{icon}</span>
    <span css={styles.message}>
      {title && <strong css={styles.title}>{title}</strong>}
      {children}
    </span>
    {onDismiss && (
      <button
        type="button"
        aria-label="Dismiss message"
        css={styles.dismiss}
        onClick={onDismiss}
      >
        {crossIcon}
      </button>
    )}
  </div>
);

export default FormErrorMessage;
