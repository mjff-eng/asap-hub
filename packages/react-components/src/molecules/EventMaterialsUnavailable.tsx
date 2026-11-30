import { isEnabled } from '@asap-hub/flags';
import { css } from '@emotion/react';
import { Card, Headline2, Headline3, Link, Paragraph } from '../atoms';
import { colour } from '../colors';
import { paperClipIcon } from '../icons';
import { createMailTo } from '../mail';
import { rem } from '../pixels';

const iconStyles = css({
  '> svg': {
    height: rem(48),
    width: 'auto',
  },
  'svg path[stroke]': {
    stroke: colour.foreground.primary,
  },
  'svg path[stroke-width]': {
    strokeWidth: 1,
  },
});
const EventMaterialUnavailable: React.FC<Record<string, never>> = () => {
  if (isEnabled('NEW_EVENT_PAGE')) {
    return (
      <div
        css={[
          css({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }),
          iconStyles,
        ]}
      >
        {paperClipIcon}
        <Headline3 legacyMargin>No meeting materials available.</Headline3>
        <Paragraph accent="tertiary">
          Nothing was shared for this event.{' '}
          <Link href={createMailTo('hub@asap.science')}>Contact ASAP</Link> if
          you have any questions.
        </Paragraph>
      </div>
    );
  }

  return (
    <Card accent="placeholder">
      <Headline2 legacyMargin styleAsHeading={4}>
        No additional meeting materials available for this event
      </Headline2>
      <Paragraph accent="tertiary">
        If you have any questions about this event,{' '}
        <Link href={createMailTo('hub@asap.science')}>contact ASAP</Link> to
        learn more.
      </Paragraph>
    </Card>
  );
};

export default EventMaterialUnavailable;
