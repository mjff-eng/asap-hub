import { css } from '@emotion/react';
import { serializeError } from 'serialize-error';

import { Card, Anchor, Button } from '../atoms';
import { errorIcon } from '../icons';
import { rem } from '../pixels';
import { mailToSupport } from '../mail';

const styles = css({
  boxSizing: 'border-box',
  maxHeight: '100%',
  display: 'grid',
  gridColumnGap: rem(12),
  gridTemplateColumns: 'min-content auto',
});

const underlineStyles = css({
  textDecoration: 'underline',
  ':hover': {
    textDecoration: 'unset',
  },
});

const mailtoDefault = (error: Error) =>
  mailToSupport({
    subject: 'Error message on the ASAP Hub',
    body: `Dear ASAP Support,
I've come across this error and it would be great if you could address it. Thank you!

Details about the issue (please don't delete, this will help our engineers solve the issue)
${btoa(
  JSON.stringify(
    {
      error: serializeError(error),
    },
    null,
    2,
  ),
)}`,
  });

type ErrorCardProps = {
  readonly error?: Error;
  readonly description?: string;
  readonly title?: string;
  readonly refreshLink?: boolean;
  readonly mailto?: (error: Error) => string;
};

const ErrorCard: React.FC<ErrorCardProps> = ({
  error,
  title,
  description,
  refreshLink = false,
  mailto = mailtoDefault,
}) => (
  <Card accent="red">
    <div css={styles}>
      {errorIcon}
      <span>
        <b>{title ?? 'Something went wrong!'}</b> <br />
        {description ?? error?.message ?? 'We have encountered an error.'}
        {refreshLink && (
          <>
            {' '}
            <Button linkStyle onClick={() => window.location.reload()}>
              Please reload the page
            </Button>
            .{' '}
          </>
        )}
        {error && (
          <span>
            <br /> If the issue persists, you can{' '}
            <Anchor href={mailto(error)}>
              <span css={underlineStyles}>contact support</span>
            </Anchor>
            .
          </span>
        )}
      </span>
    </div>
  </Card>
);

export default ErrorCard;
