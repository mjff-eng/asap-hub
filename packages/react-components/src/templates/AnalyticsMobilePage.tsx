import { css } from '@emotion/react';

import { Headline3, Paragraph } from '../atoms';
import { rem, remUnit, unitlessLineHeight } from '../pixels';
import { deskTopIcon } from '../icons';

const containerStyles = css({
  padding: `30vh ${rem(24)} 0`,
  textAlign: 'center',
});

const headlineStyles = css({
  fontSize: remUnit(26),
  margin: '16px 0',
  lineHeight: unitlessLineHeight(26, 32),
});
const AnalyticsMobilePage: React.FC = () => (
  <header css={containerStyles}>
    <div>{deskTopIcon}</div>
    <Headline3 legacyMargin>
      <span css={headlineStyles}>
        Analytics are only available on the desktop version.
      </span>
    </Headline3>
    <Paragraph accent="tertiary">
      To access all analytics features, please use the desktop version. We
      apologize for any inconvenience this may cause.
    </Paragraph>
  </header>
);

export default AnalyticsMobilePage;
