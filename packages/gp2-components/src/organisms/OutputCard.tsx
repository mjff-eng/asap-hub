import { gp2 as gp2Model } from '@asap-hub/model';
import {
  Button,
  Card,
  Display,
  formatDate,
  LinkHeadline,
  pixels,
  SharedResearchMetadata,
  UsersList,
  TagList,
  colour,
  mediaBelow,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { useState } from 'react';

import { AssociationList } from '../molecules';

const { rem } = pixels;

const titleStyles = css({
  display: 'flex',
  marginBottom: rem(12),
});

const entitiesStyles = css({
  gap: rem(15),
  margin: `${rem(4)} 0 ${rem(32)}`,
  display: 'flex',
  flexDirection: 'column',

  '&.reverse': {
    flexDirection: 'column-reverse',
  },
});

const timestampStyles = css({
  color: colour.foreground.tertiary,
  display: 'flex',
  flexDirection: 'row',
  whiteSpace: 'pre',
  fontSize: rem(14),
  fontWeight: 400,
  [mediaBelow.tablet]: {
    flexDirection: 'column',
  },
});

const tagListContainerStyles = css({
  marginBottom: rem(24),
});

const showMoreStyles = css({
  display: 'flex',
  justifyContent: 'center',
  borderTop: `1px solid ${colour.border.tertiary}`,
  paddingTop: rem(16),
  marginBottom: rem(16),
});

export const AUTHORS_TRUNCATE_FROM = 12;
const CARD_AUTHORS_MAX = 3;

type OutputCardProps = Pick<
  gp2Model.OutputResponse,
  | 'id'
  | 'addedDate'
  | 'created'
  | 'lastUpdatedPartial'
  | 'title'
  | 'workingGroups'
  | 'projects'
  | 'authors'
  | 'link'
  | 'documentType'
  | 'type'
  | 'subtype'
  | 'mainEntity'
  | 'tags'
> & {
  detailedView?: boolean;
  showTags?: boolean;
};

type OutputAuthorsProps = Pick<OutputCardProps, 'authors' | 'detailedView'>;

const OutputAuthors: React.FC<OutputAuthorsProps> = ({
  authors,
  detailedView,
}) => {
  const [showAll, setShowAll] = useState(false);
  const users = authors.map((author) => ({
    ...author,
    href: author.id && gp2Routing.users({}).user({ userId: author.id }).$,
  }));

  if (!detailedView) {
    return <UsersList users={users} max={CARD_AUTHORS_MAX} />;
  }

  const isTruncated = users.length > AUTHORS_TRUNCATE_FROM;

  return (
    <>
      <UsersList
        users={
          isTruncated && !showAll
            ? users.slice(0, AUTHORS_TRUNCATE_FROM)
            : users
        }
      />
      {isTruncated && (
        <div css={showMoreStyles}>
          <Button linkStyle onClick={() => setShowAll(!showAll)}>
            {showAll
              ? 'View Less'
              : `View ${users.length - AUTHORS_TRUNCATE_FROM} More`}
          </Button>
        </div>
      )}
    </>
  );
};

const OutputCard: React.FC<OutputCardProps> = ({
  id,
  addedDate,
  created,
  lastUpdatedPartial,
  title,
  workingGroups,
  projects,
  documentType,
  type,
  subtype,
  authors,
  link,
  mainEntity,
  detailedView = false,
  showTags = false,
  tags,
}) => (
  <Card>
    <div>
      <div css={css({ display: 'flex', gap: rem(24) })}>
        <SharedResearchMetadata
          pills={
            [
              mainEntity.type === 'WorkingGroups' ? 'Working Group' : 'Project',
              documentType,
              type,
              subtype,
            ].filter(Boolean) as string[]
          }
          link={link}
          small={false}
        />
      </div>
      {detailedView ? (
        <span css={titleStyles}>
          <Display legacyMargin styleAsHeading={4}>
            {title}
          </Display>
        </span>
      ) : (
        <div css={css({ margin: `${rem(12)} 0 ${rem(24)}` })}>
          <LinkHeadline
            legacyMargin
            level={2}
            styleAsHeading={5}
            href={gp2Routing.outputs({}).output({ outputId: id }).$}
          >
            {title}
          </LinkHeadline>
        </div>
      )}
      <OutputAuthors authors={authors} detailedView={detailedView} />
      <div
        css={entitiesStyles}
        className={`${mainEntity.type === 'Projects' ? 'reverse' : ''}`}
      >
        {workingGroups?.length && (
          <AssociationList
            type="Working Group"
            inline
            associations={workingGroups}
            max={detailedView ? undefined : 1}
          />
        )}
        {projects?.length && (
          <AssociationList
            type="Project"
            inline
            associations={projects}
            max={detailedView ? undefined : 1}
          />
        )}
      </div>
      {showTags && tags.length > 0 && (
        <div css={tagListContainerStyles}>
          <TagList max={3} tags={tags.map((tag) => tag.name)} />
        </div>
      )}
      <div css={timestampStyles}>
        <span>Date added: {formatDate(new Date(addedDate || created))}</span>
        {detailedView && (
          <span>
            {' '}
            · Last updated: {formatDate(new Date(lastUpdatedPartial))}
          </span>
        )}
      </div>
    </div>
  </Card>
);

export default OutputCard;
