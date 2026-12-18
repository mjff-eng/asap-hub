import { css } from '@emotion/react';
import { UserResponse } from '@asap-hub/model';
import { ReactNode, useState } from 'react';

import { Card, Headline2 } from '../atoms';
import { casTextStyles } from '../cas-tokens.generated';
import { colour } from '../colors';
import { chevronDownIcon, chevronUpIcon } from '../icons';
import AboutMember, { aboutMembersGridStyles } from '../molecules/AboutMember';
import { rem } from '../pixels';
import { textStyle } from '../text';

const MEMBERS_LIMIT = 10;

const styles = {
  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(24),
    padding: rem(24),
  }),
  intro: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
  header: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(16),
  }),
  description: css(
    { margin: 0, ...textStyle(casTextStyles.body.regular) },
    { color: colour.foreground.secondary },
  ),
  footer: css({
    display: 'flex',
    justifyContent: 'center',
    padding: rem(16),
    borderTop: `1px solid ${colour.border.card.default}`,
  }),
  toggle: css(
    {
      display: 'flex',
      alignItems: 'center',
      gap: rem(8),
      margin: 0,
      padding: 0,
      border: 'none',
      background: 'none',
      cursor: 'pointer',
      ...textStyle(casTextStyles.body.regular),
    },
    {
      color: colour.foreground.brand,
      span: {
        display: 'flex',
      },
      svg: {
        width: rem(16),
        height: rem(16),
        g: {
          stroke: colour.foreground.brand,
        },
      },
    },
  ),
};

type Member = Pick<
  UserResponse,
  'id' | 'firstName' | 'lastName' | 'displayName' | 'avatarUrl' | 'jobTitle'
>;

type AboutMembersCardProps<T extends Member> = {
  readonly title: string;
  readonly titleAction?: ReactNode;
  readonly description?: string;
  readonly members: ReadonlyArray<T>;
  // The line under each name, the job title by default.
  readonly getSecondLine?: (member: T) => string | undefined;
  readonly limit?: number;
};

const AboutMembersCard = <T extends Member>({
  title,
  titleAction,
  description,
  members,
  getSecondLine = ({ jobTitle }) => jobTitle,
  limit = MEMBERS_LIMIT,
}: AboutMembersCardProps<T>) => {
  const [expanded, setExpanded] = useState(false);
  const hiddenCount = members.length - limit;

  return (
    <Card shadow={false} padding={false}>
      <div css={styles.content}>
        <div css={styles.intro}>
          <div css={styles.header}>
            <Headline2 styleAsHeading={5}>{title}</Headline2>
            {titleAction && <div>{titleAction}</div>}
          </div>
          {description && <p css={styles.description}>{description}</p>}
        </div>
        <ul css={aboutMembersGridStyles}>
          {(expanded ? members : members.slice(0, limit)).map((member) => (
            <AboutMember
              key={member.id}
              member={member}
              secondLine={getSecondLine(member)}
            />
          ))}
        </ul>
      </div>
      {hiddenCount > 0 && (
        <div css={styles.footer}>
          <button
            type="button"
            css={styles.toggle}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'View Less' : `View ${hiddenCount} More`}
            <span aria-hidden="true">
              {expanded ? chevronUpIcon : chevronDownIcon}
            </span>
          </button>
        </div>
      )}
    </Card>
  );
};

export default AboutMembersCard;
