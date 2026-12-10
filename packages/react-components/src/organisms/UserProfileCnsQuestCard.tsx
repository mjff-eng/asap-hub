import { css } from '@emotion/react';
import { about } from '@asap-hub/routing';

import { Card, Headline3, Link } from '../atoms';
import { colour } from '../colors';
import { arrowRightIcon } from '../icons';
import { cnsQuestBackgroundImage } from '../images';
import { rem } from '../pixels';
import {
  bodyTextStyles,
  cardContentStyles,
} from './shared-user-profile-card-styles';

export const cnsQuestMembersAnchorId = 'cns-quest-members';

const cardStyles = css({
  background: `url(${cnsQuestBackgroundImage}) ${colour.background.secondary} right center / cover no-repeat`,
});

const descriptionStyles = css(bodyTextStyles, {
  maxWidth: rem(540),
});

const UserProfileCnsQuestCard: React.FC = () => (
  <Card
    padding={false}
    shadow={false}
    title="About the CNS Quest team"
    overrideStyles={cardStyles}
  >
    <div css={cardContentStyles}>
      <Headline3 styleAsHeading={5}>About the CNS Quest team</Headline3>
      <p css={descriptionStyles}>
        The team from CNS Quest, the wider initiative ASAP sits within, covering
        central nervous system conditions beyond Parkinson's.
      </p>
      <div>
        <Link
          buttonStyle
          small
          noMargin
          href={`${about({}).whosInvolved({}).$}#${cnsQuestMembersAnchorId}`}
        >
          See all members
          {arrowRightIcon}
        </Link>
      </div>
    </div>
  </Card>
);

export default UserProfileCnsQuestCard;
