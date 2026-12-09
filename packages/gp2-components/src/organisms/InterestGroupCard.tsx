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
} from '@asap-hub/react-components';
import { gp2 } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { useLayoutEffect, useRef, useState } from 'react';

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
  gap: rem(16),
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
});

type DescriptionProps = {
  readonly children: string;
  readonly background: string;
};

const Description: React.FC<DescriptionProps> = ({ children, background }) => {
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const textElement = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const element = textElement.current;
    if (!element || expanded) {
      return undefined;
    }
    const measure = () =>
      setOverflows(element.scrollHeight > element.clientHeight);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [children, expanded]);

  return (
    <div css={descriptionStyles}>
      <p
        ref={textElement}
        css={expanded ? expandedTextStyles : clampedTextStyles}
      >
        {children}
        {expanded && overflows && (
          <>
            {' '}
            <Button
              linkStyle
              overrideStyles={toggleStyles}
              onClick={() => setExpanded(false)}
            >
              Read less
            </Button>
          </>
        )}
      </p>
      {!expanded && overflows && (
        <span css={readMoreStyles(background)}>
          …{' '}
          <Button
            linkStyle
            overrideStyles={toggleStyles}
            onClick={() => setExpanded(true)}
          >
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
          <Pill small={false} noMargin accent="neutral">
            Interest Group
          </Pill>
        </div>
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
                    <span css={avatarStyles}>
                      <Avatar
                        firstName={firstName}
                        lastName={lastName}
                        imageUrl={avatarUrl}
                      />
                    </span>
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
