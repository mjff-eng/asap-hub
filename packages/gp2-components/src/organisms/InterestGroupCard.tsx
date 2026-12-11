import {
  Avatar,
  Button,
  Card,
  colour,
  ellipsisStyles,
  googleDriveIcon,
  irisCeruleanGradientStyles,
  Link,
  LinkHeadline,
  Paragraph,
  Pill,
  pixels,
  TagList,
  text,
  useTextTruncation,
} from '@asap-hub/react-components';
import { gp2 } from '@asap-hub/routing';
import { css } from '@emotion/react';

const { rem } = pixels;
const { interestGroups, users } = gp2;

type InterestGroupLeader = {
  readonly id: string;
  readonly displayName: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly avatarUrl?: string;
  readonly inactiveSinceDate?: string;
};

export type InterestGroupCardProps = {
  readonly id: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly active: boolean;
  readonly tags: ReadonlyArray<{ readonly id: string; readonly name: string }>;
  readonly leaders: ReadonlyArray<InterestGroupLeader>;
  readonly googleDrive?: string;
};

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(24),
});

const headingStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
  width: '100%',
});

const pillsStyles = css({
  display: 'flex',
  gap: rem(8),
});

const descriptionStyles = css(text.headlineStyles['body/regular'], {
  position: 'relative',
  width: '100%',
  color: colour.foreground.tertiary,
});

const clampedTextStyles = css(ellipsisStyles, {
  WebkitLineClamp: 2,
  margin: 0,
});

const expandedTextStyles = css({
  margin: 0,
});

const readMoreStyles = (background: string) =>
  css({
    position: 'absolute',
    right: 0,
    bottom: 0,
    paddingLeft: rem(4),
    backgroundColor: background,
  });

const toggleStyles = css(text.headlineStyles['button/small']);

const gradientBarStyles = css({
  width: '100%',
  height: rem(4),
  ...irisCeruleanGradientStyles,
});

const ledByStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(8),
});

const leadersStyles = css(ledByStyles, {
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

const leaderStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(4),
});

const avatarStyles = css({
  width: rem(24),
  margin: 0,
});

type DescriptionProps = {
  readonly children: string;
  readonly background: string;
};

const Description: React.FC<DescriptionProps> = ({ children, background }) => {
  const { ref, isExpanded, needsExpansion, toggle } =
    useTextTruncation(children);

  return (
    <div css={descriptionStyles}>
      <div ref={ref} css={isExpanded ? expandedTextStyles : clampedTextStyles}>
        {children}
        {isExpanded && (
          <>
            {' '}
            <Button linkStyle overrideStyles={toggleStyles} onClick={toggle}>
              Read less
            </Button>
          </>
        )}
      </div>
      {!isExpanded && needsExpansion && (
        <span css={readMoreStyles(background)}>
          …{' '}
          <Button linkStyle overrideStyles={toggleStyles} onClick={toggle}>
            Read more
          </Button>
        </span>
      )}
    </div>
  );
};

const InterestGroupCard: React.FC<InterestGroupCardProps> = ({
  id,
  title,
  shortDescription,
  active,
  tags,
  leaders,
  googleDrive,
}) => {
  const activeLeaders = leaders.filter(
    ({ inactiveSinceDate }) => !inactiveSinceDate,
  );

  return (
    <Card accent={active ? 'default' : 'inactive'}>
      <div css={containerStyles}>
        <div css={pillsStyles}>
          <Pill small={false} noMargin accent={active ? 'info' : 'warning'}>
            {active ? 'Active' : 'Inactive'}
          </Pill>
          <Pill small={false} noMargin accent="default">
            Interest Group
          </Pill>
        </div>
        <div css={headingStyles}>
          <LinkHeadline
            styleAsHeading={5}
            level={3}
            href={interestGroups({}).interestGroup({ interestGroupId: id }).$}
          >
            {title}
          </LinkHeadline>
          <Description
            background={
              active ? colour.background.primary : colour.background.tertiary
            }
          >
            {shortDescription}
          </Description>
        </div>
        <div css={gradientBarStyles} />
        {tags.length > 0 && (
          <TagList max={3} tags={tags.map((tag) => tag.name)} />
        )}
        {activeLeaders.length > 0 && (
          <div css={ledByStyles}>
            <Paragraph noMargin accent="tertiary">
              Led by
            </Paragraph>
            <ul css={leadersStyles}>
              {activeLeaders.map(
                (
                  { id: userId, displayName, firstName, lastName, avatarUrl },
                  index,
                ) => (
                  <li key={userId} css={leaderStyles}>
                    <Avatar
                      firstName={firstName}
                      lastName={lastName}
                      imageUrl={avatarUrl}
                      overrideStyles={avatarStyles}
                    />
                    <Link href={users({}).user({ userId }).$}>
                      {displayName}
                      {index < activeLeaders.length - 1 && ','}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
        {googleDrive && (
          <Link href={googleDrive} buttonStyle small noMargin>
            {googleDriveIcon} Access drive
          </Link>
        )}
      </div>
    </Card>
  );
};

export default InterestGroupCard;
