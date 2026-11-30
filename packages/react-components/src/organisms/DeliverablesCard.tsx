import React, { ComponentProps, useState } from 'react';
import { WorkingGroupResponse } from '@asap-hub/model';
import { css } from '@emotion/react';

import { Button, Card, Headline3, Headline5, Paragraph, Pill } from '../atoms';
import { rem } from '../pixels';
import { mediaFrom } from '../layout';
import { colour } from '../colors';

const statusToAccent: Record<
  WorkingGroupResponse['deliverables'][number]['status'],
  ComponentProps<typeof Pill>['accent']
> = {
  'In Progress': 'info',
  Incomplete: 'warning',
  'Not Started': 'error',
  Complete: 'green',
  Pending: 'neutral',
};

const descriptionStyles = css({
  marginTop: rem(16),
  marginBottom: rem(16),
});

const deliverablesRowStyles = css({
  [mediaFrom.tablet]: {
    display: 'grid',
    columnGap: rem(24),
    gridTemplateColumns: `1fr ${rem(128)}`,
  },
});

const deliverablesRowSeperatorStyles = css({
  paddingBottom: rem(9),
  marginBottom: rem(9),
  borderBottom: `1px solid ${colour.border.tertiary}`,
  [`:nth-last-of-type(1)`]: {
    borderBottom: 'none',
    paddingBottom: 0,
    marginBottom: 0,
  },
});

const showMoreStyles = css({
  display: 'flex',
  justifyContent: 'center',
  paddingTop: rem(16),
  paddingBottom: rem(16),
  borderTop: `1px solid ${colour.border.tertiary}`,
});

const mobileTitle = {
  [mediaFrom.tablet]: {
    display: 'none',
  },
};
const desktopTitles = {
  display: 'none',
};

type DeliverablesCardProps = {
  deliverables: WorkingGroupResponse['deliverables'];
  limit?: number;
};
const DeliverablesCard: React.FC<DeliverablesCardProps> = ({
  deliverables,
  limit = 4,
}) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <Card>
      <Headline3 styleAsHeading={5}>Purpose</Headline3>
      <Paragraph accent="tertiary" noMargin styles={descriptionStyles}>
        The deliverables of this working group are:
      </Paragraph>
      <div css={[deliverablesRowStyles, desktopTitles]}>
        <Headline5 legacyMargin>Deliverables</Headline5>
        <Headline5 legacyMargin>Status</Headline5>
      </div>
      {deliverables
        .slice(0, expanded ? undefined : limit)
        .map(({ description, status }, index) => (
          <div
            css={[deliverablesRowStyles, deliverablesRowSeperatorStyles]}
            key={`deliverable-${index}`}
          >
            <div css={mobileTitle}>
              <Headline5 legacyMargin>Deliverables</Headline5>
            </div>
            <Paragraph accent="tertiary">{description}</Paragraph>
            <div css={mobileTitle}>
              <Headline5 legacyMargin>Status</Headline5>
            </div>
            <div css={{ display: 'inline-block' }}>
              <Pill accent={statusToAccent[status]}>{status}</Pill>
            </div>
          </div>
        ))}
      {deliverables.length > limit && (
        <div css={showMoreStyles}>
          <Button linkStyle onClick={() => setExpanded(!expanded)}>
            View {expanded ? 'Less' : 'More'} Deliverables
          </Button>
        </div>
      )}
    </Card>
  );
};
export default DeliverablesCard;
