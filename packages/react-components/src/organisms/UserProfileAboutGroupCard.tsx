import { css } from '@emotion/react';
import { about } from '@asap-hub/routing';

import { Card, Headline3, Link } from '../atoms';
import { colour } from '../colors';
import { arrowRightIcon } from '../icons';
import { cnsQuestBackgroundImage } from '../images';
import { rem } from '../pixels';
import { AboutGroup, aboutGroups } from '../utils/about-group';
import {
  bodyTextStyles,
  cardContentStyles,
} from './shared-user-profile-card-styles';

const cardStyles = css({
  background: `url(${cnsQuestBackgroundImage}) ${colour.background.secondary} right center / cover no-repeat`,
});

const descriptionStyles = css(bodyTextStyles, {
  maxWidth: rem(540),
});

type UserProfileAboutGroupCardProps = {
  readonly group: AboutGroup;
};

const UserProfileAboutGroupCard: React.FC<UserProfileAboutGroupCardProps> = ({
  group,
}) => {
  const { cardTitle, cardDescription, membersAnchorId } = aboutGroups[group];

  return (
    <Card
      padding={false}
      shadow={false}
      title={cardTitle}
      overrideStyles={cardStyles}
    >
      <div css={cardContentStyles}>
        <Headline3 styleAsHeading={5}>{cardTitle}</Headline3>
        <p css={descriptionStyles}>{cardDescription}</p>
        <div>
          <Link
            buttonStyle
            small
            noMargin
            href={`${about({}).whosInvolved({}).$}#${membersAnchorId}`}
          >
            See all members
            {arrowRightIcon}
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default UserProfileAboutGroupCard;
