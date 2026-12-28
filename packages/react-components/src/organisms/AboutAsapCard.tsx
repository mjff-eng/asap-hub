import { css } from '@emotion/react';
import { about } from '@asap-hub/routing';

import { Card, Headline3, Link } from '../atoms';
import { colour } from '../colors';
import { arrowRightIcon } from '../icons';
import { cnsQuestBackgroundImage } from '../images';
import { rem } from '../pixels';
import {
  bodyTextStyles,
  cardContentLayoutStyles,
} from './shared-user-profile-card-styles';

const styles = {
  card: css({
    background: `url(${cnsQuestBackgroundImage}) ${colour.background.secondary} right center / cover no-repeat`,
  }),
  description: css(bodyTextStyles, {
    maxWidth: rem(540),
  }),
};

const AboutAsapCard: React.FC = () => (
  <Card shadow={false} title="About ASAP" overrideStyles={styles.card}>
    <div css={cardContentLayoutStyles}>
      <Headline3 styleAsHeading={5}>About ASAP</Headline3>
      <p css={styles.description}>
        The Aligning Science Across Parkinson's (ASAP) initiative is devoted to
        accelerating the pace of discovery and informing the path to a cure for
        Parkinson's disease through collaboration, research-enabling resources,
        and data sharing.
      </p>
      <div>
        <Link buttonStyle small noMargin href={about({}).initiative({}).$}>
          Read about ASAP
          {arrowRightIcon}
        </Link>
      </div>
    </div>
  </Card>
);

export default AboutAsapCard;
