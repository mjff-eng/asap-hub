import { gp2 as gp2Model } from '@asap-hub/model';
import {
  alumniBadgeIcon,
  Anchor,
  Avatar,
  Card,
  colour,
  ExternalLinkIcon,
  getPlaceholderAvatarUrl,
  ImageLink,
  InterestGroupsIcon,
  Link,
  LinkHeadline,
  mediaBelow,
  pixels,
  TagList,
  text,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { isInternalUser } from '@asap-hub/validation';
import { format } from 'date-fns';
import { css } from '@emotion/react';
import { ReactNode } from 'react';

import {
  dateAddedIcon,
  lastUpdatedIcon,
  projectIcon,
  UserIcon,
  workingGroupIcon,
} from '../icons';

const { rem, remUnit, lineHeight } = pixels;

const formatCardDate = (date: string) => format(new Date(date), 'd MMMM yyyy');

export type OutputListCardProps = Pick<
  gp2Model.OutputResponse,
  | 'id'
  | 'title'
  | 'link'
  | 'documentType'
  | 'type'
  | 'subtype'
  | 'authors'
  | 'projects'
  | 'workingGroups'
  | 'tags'
  | 'addedDate'
  | 'created'
  | 'lastUpdatedPartial'
> & {
  readonly interestGroups?: ReadonlyArray<gp2Model.OutputOwner>;
};

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
});

const headerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
});

const headerRowStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: rem(24),
});

const pillsStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(8),
});

const borderWidth = 1;

const pillStyles = css(text.headlineStyles['body/medium'], {
  boxSizing: 'border-box',
  padding: `${rem(4 - borderWidth)} ${rem(8 - borderWidth)}`,
  border: `${borderWidth}px solid ${colour.border.primary}`,
  borderRadius: rem(12),
  color: colour.foreground.primary,
});

const accessOutputStyles = css(text.headlineStyles['button/mid'], {
  flexShrink: 0,
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(8),
  boxSizing: 'border-box',
  paddingTop: rem(8 - borderWidth),
  paddingBottom: rem(8 - borderWidth),
  paddingLeft: rem(12 - borderWidth),
  paddingRight: rem(12 - borderWidth),
  border: `${borderWidth}px solid ${colour.border.button.primary.default}`,
  borderRadius: rem(4),
  backgroundColor: colour.background.button.secondary.default,
  color: colour.foreground.button.tertiary.default,
  ':hover': {
    borderColor: colour.border.button.primary.hover,
  },
  [mediaBelow.tablet]: {
    paddingLeft: rem(8 - borderWidth),
    paddingRight: rem(8 - borderWidth),
    span: {
      display: 'none',
    },
  },
});

const slotStyles = css(text.headlineStyles['body/regular'], {
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
});

const iconRowStyles = (gap: number) =>
  css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: rem(gap),
  });

const itemsStyles = (counterGap: number) =>
  css({
    display: 'flex',
    flex: 1,
    minWidth: 0,
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: `${rem(8)} ${rem(counterGap)}`,
  });

const iconStyles = css({
  display: 'flex',
  flexShrink: 0,
  alignItems: 'center',
  height: remUnit(lineHeight),
  svg: {
    width: remUnit(20),
    height: remUnit(20),
  },
});

const listStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(8),
  margin: 0,
  padding: 0,
  listStyle: 'none',
  li: {
    display: 'flex',
    alignItems: 'center',
    gap: rem(8),
  },
  'li:not(:last-of-type)::after': {
    content: '"•"',
    color: colour.foreground.secondary,
  },
});

const authorStyles = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: rem(4),
});

const avatarSize = 20;
const avatarViewBoxSize = 90;
const avatarInitialsSize = 14;

const avatarStyles = css({
  width: remUnit(avatarSize),
  minWidth: remUnit(avatarSize),
  margin: 0,
  'svg text': {
    ...text.headlineStyles['button/small'],
    fontSize: (avatarInitialsSize * avatarViewBoxSize) / avatarSize,
  },
});

const counterSize = 24;

const counterStyles = css(text.headlineStyles['button/small'], {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  minWidth: remUnit(counterSize),
  height: remUnit(counterSize),
  border: `${borderWidth}px solid ${colour.border.tertiary}`,
  borderRadius: remUnit(counterSize / 2),
  backgroundColor: colour.background.primary,
  color: colour.foreground.tertiary,
});

const dividerStyles = css({
  width: '100%',
  margin: 0,
  border: 'none',
  borderTop: `${borderWidth}px solid ${colour.border.secondary}`,
});

const footerStyles = css(text.headlineStyles['body/regular'], {
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(24),
  color: colour.foreground.disabled,
  svg: {
    color: colour.foreground.disabled,
  },
  [mediaBelow.tablet]: {
    flexDirection: 'column',
    gap: rem(8),
  },
});

type IconRowProps = {
  readonly icon: JSX.Element;
  readonly gap?: number;
  readonly children: ReactNode;
};

const IconRow: React.FC<IconRowProps> = ({ icon, gap = 8, children }) => (
  <div css={iconRowStyles(gap)}>
    <span css={iconStyles}>{icon}</span>
    {children}
  </div>
);

type AssociationRowProps = {
  readonly icon: JSX.Element;
  readonly items: ReadonlyArray<{
    readonly key: string;
    readonly content: ReactNode;
  }>;
  readonly max: number;
  readonly counterGap?: number;
};

const AssociationRow: React.FC<AssociationRowProps> = ({
  icon,
  items,
  max,
  counterGap = 8,
}) =>
  items.length > 0 ? (
    <IconRow icon={icon}>
      <div css={itemsStyles(counterGap)}>
        <ul css={listStyles}>
          {items.slice(0, max).map(({ key, content }) => (
            <li key={key}>{content}</li>
          ))}
        </ul>
        {items.length > max && (
          <span css={counterStyles}>{`+${items.length - max}`}</span>
        )}
      </div>
    </IconRow>
  ) : null;

type OwnersRowProps = {
  readonly icon: JSX.Element;
  readonly owners?: ReadonlyArray<gp2Model.OutputOwner>;
  readonly max: number;
  readonly getHref: (id: string) => string;
};

const OwnersRow: React.FC<OwnersRowProps> = ({
  icon,
  owners = [],
  max,
  getHref,
}) => (
  <AssociationRow
    icon={icon}
    max={max}
    items={owners.map(({ id, title }) => ({
      key: id,
      content: <Link href={getHref(id)}>{title}</Link>,
    }))}
  />
);

const AuthorItem: React.FC<{ readonly author: gp2Model.OutputAuthor }> = ({
  author,
}) => {
  if (!isInternalUser(author)) {
    return (
      <div css={authorStyles}>
        <Avatar
          imageUrl={getPlaceholderAvatarUrl()}
          overrideStyles={avatarStyles}
        />
        <span>{author.displayName}</span>
      </div>
    );
  }
  const href = gp2Routing.users({}).user({ userId: author.id }).$;
  return (
    <div css={authorStyles}>
      <ImageLink link={href}>
        <Avatar
          firstName={author.firstName}
          lastName={author.lastName}
          imageUrl={author.avatarUrl}
          overrideStyles={avatarStyles}
        />
      </ImageLink>
      <Link href={href}>{author.displayName}</Link>
      {author.alumniSinceDate && alumniBadgeIcon}
    </div>
  );
};

const OutputListCard: React.FC<OutputListCardProps> = ({
  id,
  title,
  link,
  documentType,
  type,
  subtype,
  authors,
  projects,
  workingGroups,
  interestGroups,
  tags,
  addedDate,
  created,
  lastUpdatedPartial,
}) => {
  const pills: ReadonlyArray<string | undefined> = [
    'Output',
    documentType,
    type,
    subtype,
  ];

  return (
    <Card>
      <div css={containerStyles}>
        <div css={headerStyles}>
          <div css={headerRowStyles}>
            <div css={pillsStyles}>
              {pills
                .filter((pill): pill is string => !!pill)
                .map((pill) => (
                  <span key={pill} css={pillStyles}>
                    {pill}
                  </span>
                ))}
            </div>
            {link && (
              <Anchor
                href={link}
                aria-label="Access Output"
                css={accessOutputStyles}
              >
                <span>Access Output</span>
                <ExternalLinkIcon
                  size={20}
                  color={colour.foreground.button.tertiary.default}
                />
              </Anchor>
            )}
          </div>
          <LinkHeadline
            styleAsHeading={5}
            level={3}
            href={gp2Routing.outputs({}).output({ outputId: id }).$}
          >
            {title}
          </LinkHeadline>
        </div>
        <div css={slotStyles}>
          <AssociationRow
            icon={<UserIcon color={colour.foreground.tertiary} />}
            max={3}
            counterGap={24}
            items={authors.map((author) => ({
              key: author.id,
              content: <AuthorItem author={author} />,
            }))}
          />
          <OwnersRow
            icon={projectIcon}
            owners={projects}
            max={1}
            getHref={(projectId) =>
              gp2Routing.projects({}).project({ projectId }).$
            }
          />
          <OwnersRow
            icon={workingGroupIcon}
            owners={workingGroups}
            max={3}
            getHref={(workingGroupId) =>
              gp2Routing.workingGroups({}).workingGroup({ workingGroupId }).$
            }
          />
          <OwnersRow
            icon={<InterestGroupsIcon />}
            owners={interestGroups}
            max={3}
            getHref={(interestGroupId) =>
              gp2Routing.interestGroups({}).interestGroup({ interestGroupId }).$
            }
          />
          <TagList max={3} tags={tags.map((tag) => tag.name)} />
          <hr css={dividerStyles} />
        </div>
        <div css={footerStyles}>
          <IconRow icon={dateAddedIcon} gap={12}>
            <span>Date added: {formatCardDate(addedDate || created)}</span>
          </IconRow>
          <IconRow icon={lastUpdatedIcon} gap={12}>
            <span>Last updated: {formatCardDate(lastUpdatedPartial)}</span>
          </IconRow>
        </div>
      </div>
    </Card>
  );
};

export default OutputListCard;
