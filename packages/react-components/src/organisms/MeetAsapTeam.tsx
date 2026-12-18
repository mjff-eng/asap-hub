import { css } from '@emotion/react';
import { AsapAreaMember, AsapAreaResponse } from '@asap-hub/model';
import { ReactNode, useEffect, useMemo, useState } from 'react';

import { Card, CopyButton, Headline2, Headline3, Overlay } from '../atoms';
import { CasTextStyle, casTextStyles } from '../cas-tokens.generated';
import { colour } from '../colors';
import { chevronDownIcon, chevronUpIcon, mailIcon } from '../icons';
import { createMailTo } from '../mail';
import { SearchField } from '../molecules';
import { mediaBelow, mediaFrom } from '../layout';
import AboutMember, { aboutMembersGridStyles } from '../molecules/AboutMember';
import { rem } from '../pixels';
import { textStyle } from '../text';

const MEMBERS_LIMIT = 10;
const ALL_MATCHING_AREAS = 'all-matching-areas';

const mobileQuery = mediaBelow.tablet;
const desktopQuery = mediaFrom.tablet;

const text = (style: CasTextStyle) => ({ margin: 0, ...textStyle(style) });

const buttonReset = css({
  margin: 0,
  padding: 0,
  border: 'none',
  background: 'none',
  textAlign: 'left',
  cursor: 'pointer',
});

const styles = {
  card: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(24),
  }),
  intro: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
  description: css(text(casTextStyles.body.regular), {
    color: colour.foreground.secondary,
  }),
  panes: css({
    display: 'flex',
    border: `1px solid ${colour.border.card.default}`,
    borderRadius: rem(8),
    overflow: 'hidden',
    [mobileQuery]: {
      flexDirection: 'column',
      border: 'none',
      borderRadius: 0,
      overflow: 'visible',
    },
  }),
  sidebar: css({
    flexShrink: 0,
    width: rem(256),
    borderRight: `1px solid ${colour.border.card.default}`,
    [mobileQuery]: {
      display: 'none',
    },
  }),
  areasHeading: css(text(casTextStyles.body.bold), {
    padding: `${rem(12)} ${rem(24)}`,
    color: colour.foreground.tertiary,
    borderBottom: `1px solid ${colour.border.card.default}`,
  }),
  areaList: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(8),
    margin: 0,
    padding: rem(16),
    listStyle: 'none',
  }),
  areaButton: css(buttonReset, text(casTextStyles.body.medium), {
    boxSizing: 'border-box',
    width: '100%',
    minHeight: rem(48),
    padding: rem(12),
    borderRadius: rem(8),
    color: colour.foreground.tertiary,
    ':hover:enabled': {
      backgroundColor: colour.background.highlight,
    },
    ':disabled': {
      color: colour.foreground.disabled,
      cursor: 'default',
    },
  }),
  selectedAreaButton: css(text(casTextStyles.body.bold), {
    backgroundColor: colour.background.active,
    color: colour.foreground.brand,
    ':hover:enabled': {
      backgroundColor: colour.background.active,
    },
  }),
  mobileAreas: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
    paddingTop: rem(16),
    [desktopQuery]: {
      display: 'none',
    },
  }),
  mobileAreasHeading: css(text(casTextStyles.heading[6].semibold), {
    color: colour.foreground.primary,
  }),
  pickerTrigger: css(buttonReset, text(casTextStyles.body.bold), {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(16),
    boxSizing: 'border-box',
    width: '100%',
    padding: `${rem(12)} 0`,
    color: colour.foreground.primary,
    span: {
      display: 'flex',
      flexShrink: 0,
    },
    svg: {
      width: rem(20),
      height: rem(20),
    },
  }),
  mobileDivider: css({
    margin: `0 ${rem(-24)}`,
    borderBottom: `1px solid ${colour.border.card.default}`,
  }),
  sheetContainer: css({
    position: 'fixed',
    inset: 0,
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
  }),
  sheetOverlay: css({
    position: 'absolute',
    inset: 0,
  }),
  sheet: css({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: '80vh',
    backgroundColor: colour.background.primary,
  }),
  sheetHeader: css({
    padding: rem(24),
    borderBottom: `1px solid ${colour.border.card.default}`,
  }),
  sheetBody: css({
    overflowY: 'auto',
    padding: `${rem(16)} 0 ${rem(24)}`,
  }),
  sheetList: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(8),
    margin: 0,
    padding: `0 ${rem(24)}`,
    listStyle: 'none',
  }),
  sheetOption: css({
    minHeight: rem(64),
  }),
  noMatches: css({
    padding: `${rem(16)} ${rem(24)} 0`,
    ul: {
      margin: 0,
      padding: 0,
      listStyle: 'none',
    },
    li: {
      ...text(casTextStyles.caption.regular),
      color: colour.foreground.tertiary,
    },
  }),
  noMatchesHeading: css(text(casTextStyles.caption.bold), {
    color: colour.foreground.quaternary,
  }),
  content: css({
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: rem(24),
    padding: rem(24),
    [mobileQuery]: {
      padding: `${rem(24)} 0 0`,
    },
  }),
  areaHeader: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
  emails: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(12),
  }),
  emailRow: css({
    display: 'flex',
    alignItems: 'center',
    gap: rem(12),
  }),
  emailLink: css(text(casTextStyles.button.default), {
    display: 'flex',
    alignItems: 'center',
    gap: rem(8),
    minWidth: 0,
    padding: `${rem(11)} ${rem(16)}`,
    border: `1px solid ${colour.border.button.secondary.default}`,
    borderRadius: rem(4),
    backgroundColor: colour.background.primary,
    color: colour.foreground.secondary,
    textDecoration: 'none',
    ':hover, :focus': {
      borderColor: colour.border.button.secondary.hover,
    },
    ':active': {
      borderColor: colour.border.button.secondary.default,
    },
    svg: {
      flexShrink: 0,
    },
  }),
  emailText: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  emailDomain: css({
    color: colour.foreground.quaternary,
  }),
  copyButton: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: rem(48),
    height: rem(48),
    '& > div:last-child, svg': {
      width: rem(24),
      height: rem(24),
    },
  }),
  members: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
  membersHeading: css(text(casTextStyles.body.bold), {
    color: colour.foreground.secondary,
  }),
  memberAreas: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: rem(8),
    marginTop: rem(4),
  }),
  areaPill: css(buttonReset, text(casTextStyles.caption.bold), {
    padding: `0 ${rem(8)}`,
    borderRadius: rem(12),
    backgroundColor: colour.background.highlight,
    color: colour.foreground.brand,
    whiteSpace: 'nowrap',
  }),
  toggle: css(buttonReset, text(casTextStyles.button.default), {
    alignSelf: 'flex-start',
    color: colour.foreground.brand,
  }),
  resultsHeading: css(text(casTextStyles.body.regular), {
    color: colour.foreground.secondary,
    strong: {
      fontWeight: casTextStyles.body.bold.fontWeight,
    },
  }),
  hint: css(text(casTextStyles.caption.regular), {
    color: colour.foreground.quaternary,
  }),
  emptyState: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: rem(16),
    paddingTop: rem(16),
    textAlign: 'center',
  }),
  emptyStateTitle: css(text(casTextStyles.heading[5].bold), {
    color: colour.foreground.primary,
  }),
};

type Match = {
  readonly member: AsapAreaMember;
  readonly areas: AsapAreaResponse[];
};

const matchesSearch = (member: AsapAreaMember, searchTerm: string) =>
  [member.displayName, `${member.firstName} ${member.lastName}`].some((name) =>
    name.toLowerCase().includes(searchTerm),
  );

const pluralise = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

const ExpandableList: React.FC<{ readonly items: ReactNode[] }> = ({
  items,
}) => {
  const [expanded, setExpanded] = useState(false);
  const hiddenCount = items.length - MEMBERS_LIMIT;

  return (
    <>
      <ul css={aboutMembersGridStyles}>
        {expanded ? items : items.slice(0, MEMBERS_LIMIT)}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          css={styles.toggle}
          onClick={() => setExpanded(!expanded)}
        >
          {`View ${hiddenCount} ${expanded ? 'less' : 'more'}`}
        </button>
      )}
    </>
  );
};

const MemberItem: React.FC<{
  readonly member: AsapAreaMember;
  readonly areas?: AsapAreaResponse[];
  readonly onAreaClick?: (areaId: string) => void;
}> = ({ member, areas, onAreaClick }) => (
  <AboutMember member={member}>
    {areas && (
      <div css={styles.memberAreas}>
        {areas.map((area) => (
          <button
            key={area.id}
            type="button"
            css={styles.areaPill}
            onClick={() => onAreaClick?.(area.id)}
          >
            {area.name}
          </button>
        ))}
      </div>
    )}
  </AboutMember>
);

const AreaEmail: React.FC<{ readonly email: string }> = ({ email }) => {
  const atIndex = email.indexOf('@');
  return (
    <div css={styles.emailRow}>
      <a href={createMailTo(email)} css={styles.emailLink}>
        {mailIcon}
        <span css={styles.emailText}>
          {email.slice(0, atIndex)}
          <span css={styles.emailDomain}>{email.slice(atIndex)}</span>
        </span>
      </a>
      <CopyButton
        hoverTooltipText="Copy Email"
        clickTooltipText="Email Copied"
        onClick={() => navigator.clipboard.writeText(email)}
        overrideStyles={styles.copyButton}
      />
    </div>
  );
};

const AreaDetail: React.FC<{ readonly area: AsapAreaResponse }> = ({
  area,
}) => (
  <>
    <div css={styles.areaHeader}>
      <Headline3 styleAsHeading={6}>{area.name}</Headline3>
      <p css={styles.description}>{area.objective}</p>
    </div>
    <div css={styles.emails}>
      {[area.primaryEmail, area.secondaryEmail].map(
        (email) => email && <AreaEmail key={email} email={email} />,
      )}
    </div>
    <div css={styles.members}>
      <p css={styles.membersHeading}>
        {pluralise(area.members.length, 'Member', 'Members')}
      </p>
      <ExpandableList
        key={area.id}
        items={area.members.map((member) => (
          <MemberItem key={member.id} member={member} />
        ))}
      />
    </div>
  </>
);

const SearchResults: React.FC<{
  readonly query: string;
  readonly matches: Match[];
  readonly area?: AsapAreaResponse;
  readonly onAreaClick: (areaId: string) => void;
}> = ({ query, matches, area, onAreaClick }) =>
  matches.length ? (
    <>
      <p css={styles.resultsHeading}>
        <strong>
          {pluralise(matches.length, 'person matches', 'people match')}
        </strong>{' '}
        “{query}”{area && ` in ${area.name}`}
      </p>
      <ExpandableList
        key={`${query}-${area?.id}`}
        items={matches.map(({ member, areas }) => (
          <MemberItem
            key={member.id}
            member={member}
            areas={areas}
            onAreaClick={onAreaClick}
          />
        ))}
      />
      <p css={styles.hint}>
        Someone in more than one area appears once here, with every area they
        belong to. Tap an area to open it.
      </p>
    </>
  ) : (
    <div css={styles.emptyState}>
      <p css={styles.emptyStateTitle}>No results found.</p>
      <p css={styles.description}>
        Please double-check your search for any typos or try a different search
        term.
      </p>
    </div>
  );

type AreaOption = {
  readonly id: string;
  readonly label: string;
  readonly onSelect: () => void;
};

const AreaPicker: React.FC<{
  readonly options: AreaOption[];
  readonly currentId?: string;
  readonly unmatchedAreas: AsapAreaResponse[];
}> = ({ options, currentId, unmatchedAreas }) => {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.id === currentId);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) =>
      event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        css={styles.pickerTrigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {current?.label}
        <span aria-hidden="true">{chevronDownIcon}</span>
      </button>
      {open && (
        <div css={styles.sheetContainer}>
          <div css={styles.sheetOverlay}>
            <Overlay onClick={() => setOpen(false)} />
          </div>
          <div role="dialog" aria-label="Areas" css={styles.sheet}>
            <button
              type="button"
              css={[styles.pickerTrigger, styles.sheetHeader]}
              aria-expanded
              onClick={() => setOpen(false)}
            >
              {current?.label}
              <span aria-hidden="true">{chevronUpIcon}</span>
            </button>
            <div css={styles.sheetBody}>
              <ul css={styles.sheetList}>
                {options
                  .filter((option) => option.id !== currentId)
                  .map((option) => (
                    <li key={option.id}>
                      <button
                        type="button"
                        css={[styles.areaButton, styles.sheetOption]}
                        onClick={() => {
                          option.onSelect();
                          setOpen(false);
                        }}
                      >
                        {option.label}
                      </button>
                    </li>
                  ))}
              </ul>
              {unmatchedAreas.length > 0 && (
                <div css={styles.noMatches}>
                  <p css={styles.noMatchesHeading}>No matches in</p>
                  <ul>
                    {unmatchedAreas.map((area) => (
                      <li key={area.id}>{area.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

type MeetAsapTeamProps = {
  readonly areas: ReadonlyArray<AsapAreaResponse>;
  readonly initialAreaId?: string;
};

const MeetAsapTeam: React.FC<MeetAsapTeamProps> = ({
  areas,
  initialAreaId,
}) => {
  const [query, setQuery] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState(
    initialAreaId ?? areas[0]?.id,
  );
  const [searchAreaId, setSearchAreaId] = useState<string>();

  const trimmedQuery = query.trim();
  const searchTerm = trimmedQuery.toLowerCase();
  const isSearching = searchTerm.length > 0;

  const { matches, matchCountByArea } = useMemo(() => {
    const matchesById = new Map<string, Match>();
    const countByArea = new Map<string, number>();
    if (searchTerm) {
      areas.forEach((area) =>
        area.members
          .filter((member) => matchesSearch(member, searchTerm))
          .forEach((member) => {
            countByArea.set(area.id, (countByArea.get(area.id) ?? 0) + 1);
            const match = matchesById.get(member.id) ?? {
              member,
              areas: [],
            };
            match.areas.push(area);
            matchesById.set(member.id, match);
          }),
      );
    }
    return {
      matches: [...matchesById.values()],
      matchCountByArea: countByArea,
    };
  }, [areas, searchTerm]);

  const selectedArea =
    areas.find((area) => area.id === selectedAreaId) ?? areas[0];

  const searchArea = isSearching
    ? areas.find(
        (area) => area.id === searchAreaId && matchCountByArea.has(area.id),
      )
    : undefined;
  const visibleMatches = searchArea
    ? matches.filter(({ areas: memberAreas }) =>
        memberAreas.includes(searchArea),
      )
    : matches;

  const openArea = (areaId: string) => {
    setSelectedAreaId(areaId);
    setSearchAreaId(isSearching ? areaId : undefined);
  };

  const showAllMatches = () => setSearchAreaId(undefined);

  const areaLabel = (area: AsapAreaResponse) => {
    if (!isSearching) {
      return `${area.name} (${area.members.length})`;
    }
    const count = matchCountByArea.get(area.id);
    return count ? `${area.name} (${count})` : area.name;
  };

  return (
    <Card shadow={false} overrideStyles={styles.card}>
      <div css={styles.intro}>
        <Headline2 styleAsHeading={5}>Meet the ASAP team</Headline2>
        <p css={styles.description}>
          Team ASAP is the staff who run the initiative day to day. Open an area
          to see who works in it and who to contact.
        </p>
      </div>
      <div>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search by name"
          padding={false}
        />
      </div>
      <div css={styles.panes} id="asap-areas">
        <nav css={styles.sidebar} aria-label="Areas">
          <p css={styles.areasHeading}>Areas</p>
          <ul css={styles.areaList}>
            {isSearching && (
              <li>
                <button
                  type="button"
                  css={[
                    styles.areaButton,
                    !searchArea && styles.selectedAreaButton,
                  ]}
                  aria-current={!searchArea || undefined}
                  onClick={showAllMatches}
                >
                  {`All matching areas (${matches.length})`}
                </button>
              </li>
            )}
            {areas.map((area) => {
              const isSelected = isSearching
                ? area.id === searchArea?.id
                : area.id === selectedArea?.id;
              return (
                <li key={area.id}>
                  <button
                    type="button"
                    css={[
                      styles.areaButton,
                      isSelected && styles.selectedAreaButton,
                    ]}
                    aria-current={isSelected || undefined}
                    disabled={isSearching && !matchCountByArea.has(area.id)}
                    onClick={() => openArea(area.id)}
                  >
                    {areaLabel(area)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div css={styles.mobileAreas}>
          <p css={styles.mobileAreasHeading}>Areas</p>
          <div>
            <AreaPicker
              options={[
                ...(isSearching
                  ? [
                      {
                        id: ALL_MATCHING_AREAS,
                        label: `All matching areas (${matches.length})`,
                        onSelect: showAllMatches,
                      },
                    ]
                  : []),
                ...areas
                  .filter(
                    (area) => !isSearching || matchCountByArea.has(area.id),
                  )
                  .map((area) => ({
                    id: area.id,
                    label: areaLabel(area),
                    onSelect: () => openArea(area.id),
                  })),
              ]}
              currentId={
                isSearching
                  ? searchArea?.id ?? ALL_MATCHING_AREAS
                  : selectedArea?.id
              }
              unmatchedAreas={
                isSearching
                  ? areas.filter((area) => !matchCountByArea.has(area.id))
                  : []
              }
            />
            <div css={styles.mobileDivider} />
          </div>
        </div>
        <div css={styles.content}>
          {isSearching ? (
            <SearchResults
              query={trimmedQuery}
              matches={visibleMatches}
              area={searchArea}
              onAreaClick={openArea}
            />
          ) : (
            selectedArea && <AreaDetail area={selectedArea} />
          )}
        </div>
      </div>
    </Card>
  );
};

export default MeetAsapTeam;
