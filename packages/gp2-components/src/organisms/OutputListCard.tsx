import { gp2 as gp2Model } from '@asap-hub/model';
import {
  Anchor,
  calendarIcon,
  Card,
  colour,
  ExternalLinkIcon,
  formatDate,
  InterestGroupsIcon,
  Link,
  LinkHeadline,
  mediaBelow,
  pixels,
  Tag,
  TagList,
  text,
  UsersList,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { ReactNode } from 'react';

import { projectIcon, userIcon, workingGroupIcon } from '../icons';

const { rem, remUnit, lineHeight } = pixels;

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
  gap: rem(16),
});

const headerRowStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: rem(16),
});

const pillsStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(8),
});

const borderWidth = 1;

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
  svg: {
    stroke: colour.foreground.button.tertiary.default,
  },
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

const associationsStyles = css(text.headlineStyles['body/regular'], {
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
});

const iconRowStyles = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: rem(8),
});

const rowContentStyles = css({
  display: 'flex',
  flex: 1,
  minWidth: 0,
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(8),
});

// The separator span makes its li taller than the last one, and the list
// stretches items to the top, so the authors would sit at different heights.
const authorsStyles = css({
  display: 'contents',
  '& ul': {
    alignItems: 'center',
  },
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

const ownersStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(8),
  margin: 0,
  padding: 0,
  listStyle: 'none',
  'li:not(:last-of-type)::after': {
    content: '"•"',
    marginLeft: rem(8),
  },
});

const chipSize = 24;
const chipBorderWidth = 1;
// Avatar placeholders draw their label at 36px in a 90px viewBox, which is
// scaled down to the circle inside the border.
const chipFontSize = (36 * (chipSize - 2 * chipBorderWidth)) / 90;

const overflowChipStyles = css(text.headlineStyles[4], {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  minWidth: remUnit(chipSize),
  height: remUnit(chipSize),
  border: `${chipBorderWidth}px solid ${colour.border.tertiary}`,
  borderRadius: remUnit(chipSize / 2),
  backgroundColor: colour.background.primary,
  color: colour.foreground.tertiary,
  fontSize: remUnit(chipFontSize),
  lineHeight: 1,
});

const dividerStyles = css({
  width: '100%',
  margin: 0,
  border: 'none',
  borderTop: `1px solid ${colour.border.tertiary}`,
});

const footerStyles = css(text.headlineStyles['body/regular'], {
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(24),
  color: colour.foreground.disabled,
  [mediaBelow.tablet]: {
    flexDirection: 'column',
    gap: rem(8),
  },
});

type IconRowProps = {
  readonly icon: JSX.Element;
  readonly children: ReactNode;
};

const IconRow: React.FC<IconRowProps> = ({ icon, children }) => (
  <div css={iconRowStyles}>
    <span css={iconStyles}>{icon}</span>
    <div css={rowContentStyles}>{children}</div>
  </div>
);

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
}) =>
  owners.length > 0 ? (
    <IconRow icon={icon}>
      <ul css={ownersStyles}>
        {owners.slice(0, max).map(({ id, title }) => (
          <li key={id}>
            <Link href={getHref(id)}>{title}</Link>
          </li>
        ))}
      </ul>
      {owners.length > max && (
        <span css={overflowChipStyles}>{`+${owners.length - max}`}</span>
      )}
    </IconRow>
  ) : null;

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
  const hasAssociations = [
    authors,
    projects,
    workingGroups,
    interestGroups,
  ].some((list) => !!list?.length);

  return (
    <Card>
      <div css={containerStyles}>
        <div css={headerStyles}>
          <div css={headerRowStyles}>
            <div css={pillsStyles}>
              {pills
                .filter((pill): pill is string => !!pill)
                .map((pill) => (
                  <Tag key={pill}>{pill}</Tag>
                ))}
            </div>
            {link && (
              <Anchor
                href={link}
                aria-label="Access Output"
                css={accessOutputStyles}
              >
                <span>Access Output</span>
                <ExternalLinkIcon size={20} />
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
        {hasAssociations && (
          <div css={associationsStyles}>
            {authors.length > 0 && (
              <IconRow icon={userIcon}>
                <div css={authorsStyles}>
                  <UsersList
                    users={authors.map((author) => ({
                      ...author,
                      href:
                        author.id &&
                        gp2Routing.users({}).user({ userId: author.id }).$,
                    }))}
                    max={3}
                    label=""
                    separator="•"
                    noMargin
                  />
                </div>
              </IconRow>
            )}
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
                gp2Routing.interestGroups({}).interestGroup({ interestGroupId })
                  .$
              }
            />
          </div>
        )}
        {tags.length > 0 && (
          <TagList max={3} tags={tags.map((tag) => tag.name)} />
        )}
        <hr css={dividerStyles} />
        <div css={footerStyles}>
          <IconRow icon={calendarIcon}>
            <span>
              Date added: {formatDate(new Date(addedDate || created))}
            </span>
          </IconRow>
          <IconRow icon={calendarIcon}>
            <span>
              Last updated: {formatDate(new Date(lastUpdatedPartial))}
            </span>
          </IconRow>
        </div>
      </div>
    </Card>
  );
};

export default OutputListCard;
