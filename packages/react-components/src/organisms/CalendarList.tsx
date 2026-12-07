import { css } from '@emotion/react';
import { BasicCalendarResponse } from '@asap-hub/model';
import { FC, ReactNode, useState } from 'react';

import { Card, Headline3, Paragraph, Link, Button } from '../atoms';
import { rem } from '../pixels';
import { mediaFrom } from '../layout';
import { paddingStyles } from '../card';
import { CalendarLink } from '../molecules';
import { colour } from '../colors';

const containerStyles = css({
  display: 'grid',
  gridRowGap: rem(24),
});

// The title and the description, 16px apart and 24px above the list
const headerStyles = css({
  display: 'grid',
  rowGap: rem(16),
  marginBottom: rem(24),
});

const listStyles = css({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  '& > li + li': {
    borderTop: `1px solid ${colour.border.tertiary}`,
  },
});

// A calendar and its subscribe button. Neither has a margin of its own: the
// row sets the space around them. From tablet up they sit side by side with
// 12px above and below; on mobile the button goes under the name, full width
// and 16px below it, with 24px above and below the row.
const rowStyles = css({
  display: 'flex',
  flexDirection: 'column',
  rowGap: rem(16),
  paddingTop: rem(24),
  paddingBottom: rem(24),
  'li:first-of-type > &': { paddingTop: 0 },
  'li:last-of-type > &': { paddingBottom: 0 },
  [mediaFrom.tablet]: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: rem(24),
    paddingTop: rem(12),
    paddingBottom: rem(12),
  },
});

const nameStyles = css({
  display: 'flex',
  minWidth: 0,
});

// Lines up with the first line of the name when the name wraps
const iconStyles = css({
  display: 'inline-flex',
  flexShrink: 0,
  width: rem(20),
  height: rem(20),
  marginTop: rem(2),
  marginRight: rem(12),
  '& svg': {
    width: '100%',
    height: '100%',
  },
});

const buttonStyles = css({
  flexShrink: 0,
});

// The footer is as wide as the card, outside its padding
const showMoreStyles = css({
  display: 'flex',
  justifyContent: 'center',
  paddingTop: rem(16),
  paddingBottom: rem(16),
  borderTop: `1px solid ${colour.border.tertiary}`,
});

interface CalendarListProps {
  calendars: ReadonlyArray<BasicCalendarResponse & { href?: string }>;
  title: string;
  description?: string;
  hideSupportText?: boolean;
  icon?: ReactNode;
  hideCalendarColour?: boolean;
  emptyMessage?: string;
}
const CalendarList: FC<CalendarListProps> = ({
  calendars,
  title,
  description,
  hideSupportText = false,
  icon,
  hideCalendarColour = false,
  emptyMessage,
}) => {
  const truncateFrom = 5;
  const [showMore, setShowMore] = useState(false);
  const displayShowMoreButton = calendars.length > truncateFrom;

  return (
    <div css={containerStyles}>
      <Card padding={false}>
        <div css={paddingStyles}>
          <div css={headerStyles}>
            <Headline3 styleAsHeading={5}>{title}</Headline3>
            {description && (
              <Paragraph accent="tertiary" noMargin>
                {description}
              </Paragraph>
            )}
          </div>
          {!calendars.length && emptyMessage && (
            <Paragraph
              accent="primary"
              noMargin
              styles={css({ fontWeight: 500 })}
            >
              {emptyMessage}
            </Paragraph>
          )}
          {!!calendars.length && (
            <ul css={listStyles}>
              {calendars
                .slice(0, showMore ? undefined : truncateFrom)
                .map(({ id, name, color, href }) => (
                  <li key={id}>
                    <div css={rowStyles}>
                      <Paragraph accent="primary" noMargin>
                        <span css={nameStyles}>
                          {icon && <span css={iconStyles}>{icon}</span>}
                          {!hideCalendarColour && (
                            <span css={{ color, paddingRight: rem(14) }}>
                              ●
                            </span>
                          )}
                          <span
                            css={
                              hideCalendarColour
                                ? undefined
                                : { fontWeight: 'bold' }
                            }
                          >
                            {href ? (
                              <Link href={href} openInNewTab>
                                {name}
                              </Link>
                            ) : (
                              name
                            )}
                          </span>
                        </span>
                      </Paragraph>
                      <div css={buttonStyles}>
                        <CalendarLink id={id} noMargin />
                      </div>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </div>
        {displayShowMoreButton && (
          <div css={showMoreStyles}>
            <Button linkStyle onClick={() => setShowMore(!showMore)}>
              View {showMore ? 'Less' : 'More'}
            </Button>
          </div>
        )}
      </Card>
      {!hideSupportText && (
        <Paragraph accent="tertiary">
          Having issues? Set up your calendar manually with these instructions
          for{' '}
          <Link href="https://support.apple.com/en-us/guide/calendar/icl1022/mac">
            Apple Calendar
          </Link>{' '}
          or{' '}
          <Link href="https://support.microsoft.com/en-us/office/import-or-subscribe-to-a-calendar-in-outlook-com-cff1429c-5af6-41ec-a5b4-74f2c278e98c">
            Outlook
          </Link>
          .
        </Paragraph>
      )}
    </div>
  );
};

export default CalendarList;
