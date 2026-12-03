import {
  buildPatch,
  decideEntry,
  EntryState,
  FieldAction,
  Fields,
  invertActions,
  Version,
  Window,
} from '../decide';

const AUTHOR = 'author-id';
const OTHER = 'other-id';
const HUB = 'hub-id';

const window: Window = {
  authorId: AUTHOR,
  from: '2026-10-02T22:00:00.000Z',
  to: '2026-10-03T03:40:00.000Z',
  excludedFields: ['lastUpdated', 'orcidLastModifiedDate'],
  locale: 'en-US',
};

const published: EntryState = {
  archived: false,
  published: true,
  hasDraft: false,
};

const fields = (values: Record<string, unknown>): Fields =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, { 'en-US': value }]),
  );

const version = (
  createdAt: string,
  createdBy: string,
  values: Record<string, unknown>,
): Version => ({ createdAt, createdBy, fields: fields(values) });

const base = { firstName: 'Jane', lastName: 'Doe' };
const before = version('2026-09-07T17:00:00.000Z', HUB, base);
const authorEdit = version('2026-10-02T22:11:00.000Z', AUTHOR, {
  ...base,
  contactEmail: 'wrong@example.com',
  personalEmail: 'other.person@example.com',
  stateOrProvince: 'Somewhere',
  lastUpdated: '2026-10-02T22:11:00.000Z',
});

describe('decideEntry', () => {
  it('ignores entries the author did not change in the window', () => {
    const outside = version('2026-10-05T10:00:00.000Z', AUTHOR, {
      ...base,
      contactEmail: 'later@example.com',
    });
    expect(decideEntry([before, outside], published, window)).toEqual({
      fields: [],
    });
  });

  it('restores every field the author changed when nobody touched it since', () => {
    const sync = version('2026-10-08T19:00:00.000Z', HUB, {
      ...base,
      contactEmail: 'wrong@example.com',
      personalEmail: 'other.person@example.com',
      stateOrProvince: 'Somewhere',
      lastUpdated: '2026-10-02T22:11:00.000Z',
      orcidLastModifiedDate: '2026-10-08',
    });
    const decision = decideEntry([sync, before, authorEdit], published, window);

    expect(decision.skipReason).toBeUndefined();
    expect(decision.fields).toEqual([
      {
        field: 'contactEmail',
        status: 'restore',
        restoreTo: null,
        expected: 'wrong@example.com',
        current: 'wrong@example.com',
        authorChangedAt: authorEdit.createdAt,
      },
      {
        field: 'personalEmail',
        status: 'restore',
        restoreTo: null,
        expected: 'other.person@example.com',
        current: 'other.person@example.com',
        authorChangedAt: authorEdit.createdAt,
      },
      {
        field: 'stateOrProvince',
        status: 'restore',
        restoreTo: null,
        expected: 'Somewhere',
        current: 'Somewhere',
        authorChangedAt: authorEdit.createdAt,
      },
    ]);
  });

  it('skips a field someone changed after the author, and restores the rest', () => {
    const userFix = version('2026-10-20T09:00:00.000Z', HUB, {
      ...base,
      contactEmail: 'jane@example.com',
      personalEmail: 'other.person@example.com',
      stateOrProvince: 'Somewhere',
    });
    const decision = decideEntry(
      [before, authorEdit, userFix],
      published,
      window,
    );

    expect(
      decision.fields.map(
        ({ field, status, changedAfterBy, changedAfterAt }) => ({
          field,
          status,
          changedAfterBy,
          changedAfterAt,
        }),
      ),
    ).toEqual([
      {
        field: 'contactEmail',
        status: 'skip',
        changedAfterBy: HUB,
        changedAfterAt: userFix.createdAt,
      },
      {
        field: 'personalEmail',
        status: 'restore',
        changedAfterBy: undefined,
        changedAfterAt: undefined,
      },
      {
        field: 'stateOrProvince',
        status: 'restore',
        changedAfterBy: undefined,
        changedAfterAt: undefined,
      },
    ]);
  });

  it('skips a field that was changed after the author and later set back to her value', () => {
    const changed = version('2026-10-20T09:00:00.000Z', OTHER, {
      ...base,
      contactEmail: 'jane@example.com',
    });
    const changedBack = version('2026-10-21T09:00:00.000Z', OTHER, {
      ...base,
      contactEmail: 'wrong@example.com',
    });
    const author = version('2026-10-02T22:11:00.000Z', AUTHOR, {
      ...base,
      contactEmail: 'wrong@example.com',
    });
    const [action] = decideEntry(
      [before, author, changed, changedBack],
      published,
      window,
    ).fields;

    expect(action).toMatchObject({
      field: 'contactEmail',
      status: 'skip',
      current: 'wrong@example.com',
      changedAfterBy: OTHER,
    });
  });

  it('restores to the value before her first edit when she edited the profile twice', () => {
    const existing = version('2026-09-07T17:00:00.000Z', HUB, {
      ...base,
      personalEmail: 'jane.personal@example.com',
    });
    const first = version('2026-10-02T22:00:00.000Z', AUTHOR, {
      ...base,
      personalEmail: 'jane.personal@example.com',
      contactEmail: 'wrong@example.com',
    });
    const second = version('2026-10-02T23:09:00.000Z', AUTHOR, {
      ...base,
      personalEmail: 'other.person@example.com',
      contactEmail: 'wrong@example.com',
    });
    const decision = decideEntry([existing, first, second], published, window);

    expect(
      decision.fields.map(({ field, restoreTo, expected, status }) => ({
        field,
        restoreTo,
        expected,
        status,
      })),
    ).toEqual([
      {
        field: 'contactEmail',
        restoreTo: null,
        expected: 'wrong@example.com',
        status: 'restore',
      },
      {
        field: 'personalEmail',
        restoreTo: 'jane.personal@example.com',
        expected: 'other.person@example.com',
        status: 'restore',
      },
    ]);
  });

  it('skips a field another account changed between her two edits', () => {
    const first = version('2026-10-02T22:00:00.000Z', AUTHOR, {
      ...base,
      city: 'Wrong City',
    });
    const other = version('2026-10-02T23:00:00.000Z', OTHER, {
      ...base,
      city: 'Right City',
    });
    const second = version('2026-10-02T23:30:00.000Z', AUTHOR, {
      ...base,
      city: 'Wrong City',
    });
    const [action] = decideEntry(
      [before, first, other, second],
      published,
      window,
    ).fields;

    expect(action).toMatchObject({
      field: 'city',
      status: 'skip',
      changedAfterBy: OTHER,
    });
  });

  it('leaves out a field the author changed and then set back herself', () => {
    const first = version('2026-10-02T22:00:00.000Z', AUTHOR, {
      ...base,
      country: 'Elsewhere',
    });
    const second = version('2026-10-02T22:30:00.000Z', AUTHOR, base);

    expect(
      decideEntry([before, first, second], published, window).fields,
    ).toEqual([]);
  });

  it('never restores excluded fields', () => {
    const author = version('2026-10-02T22:11:00.000Z', AUTHOR, {
      ...base,
      lastUpdated: '2026-10-02T22:11:00.000Z',
      orcidLastModifiedDate: '2026-10-02',
    });

    expect(decideEntry([before, author], published, window).fields).toEqual([]);
  });

  it('treats a missing field and an empty field as the same value', () => {
    const emptied = version('2026-10-02T22:11:00.000Z', AUTHOR, {
      ...base,
      contactEmail: null,
    });

    expect(decideEntry([before, emptied], published, window).fields).toEqual(
      [],
    );
  });

  it('restores link fields to their earlier links', () => {
    const link = (id: string) => ({
      sys: { type: 'Link', linkType: 'Entry', id },
    });
    const withTeam = version('2026-09-07T17:00:00.000Z', HUB, {
      ...base,
      teams: [link('membership-1')],
    });
    const author = version('2026-10-02T22:11:00.000Z', AUTHOR, {
      ...base,
      teams: [link('membership-1'), link('membership-2')],
    });
    const [action] = decideEntry([withTeam, author], published, window).fields;

    expect(action).toMatchObject({
      field: 'teams',
      status: 'restore',
      restoreTo: [link('membership-1')],
    });
  });

  it.each([
    [{ ...published, hasDraft: true }, 'draft'],
    [{ ...published, archived: true }, 'archived'],
    [{ ...published, published: false }, 'unpublished'],
  ] as const)(
    'skips every field of an entry that is not safe to publish (%o)',
    (state, reason) => {
      const decision = decideEntry([before, authorEdit], state, window);

      expect(decision.skipReason).toBe(reason);
      expect(decision.fields.map(({ status }) => status)).toEqual([
        'skip',
        'skip',
        'skip',
      ]);
    },
  );

  it('flags an entry the author created, since there is nothing to restore to', () => {
    expect(decideEntry([authorEdit], published, window)).toEqual({
      skipReason: 'no earlier version',
      fields: [],
    });
  });
});

describe('buildPatch', () => {
  const action = (
    field: string,
    restoreTo: unknown,
    expected: unknown,
  ): FieldAction => ({
    field,
    status: 'restore',
    restoreTo,
    expected,
    current: expected,
    authorChangedAt: '2026-10-02T22:11:00.000Z',
  });

  it('removes a field that was empty before and replaces one that had a value', () => {
    const current = fields({
      contactEmail: 'wrong@example.com',
      personalEmail: 'other.person@example.com',
    });
    const patch = buildPatch(
      current,
      [
        action('contactEmail', null, 'wrong@example.com'),
        action('personalEmail', 'jane@example.com', 'other.person@example.com'),
      ],
      'en-US',
    );

    expect(patch.operations).toEqual([
      { op: 'remove', path: '/fields/contactEmail' },
      {
        op: 'replace',
        path: '/fields/personalEmail/en-US',
        value: 'jane@example.com',
      },
    ]);
    expect(patch.changedSincePlan).toEqual([]);
  });

  it('replaces an existing value and adds a field the entry no longer has', () => {
    const patch = buildPatch(
      fields({ city: 'Wrong City' }),
      [action('city', 'Right City', 'Wrong City')],
      'en-US',
    );
    expect(patch.operations).toEqual([
      { op: 'replace', path: '/fields/city/en-US', value: 'Right City' },
    ]);

    const missing = buildPatch(
      {},
      [{ ...action('country', 'Somewhere', null) }],
      'en-US',
    );
    expect(missing.operations).toEqual([
      { op: 'add', path: '/fields/country', value: { 'en-US': 'Somewhere' } },
    ]);
  });

  it('does not touch a field whose value changed after the plan was made', () => {
    const planned = action('contactEmail', null, 'wrong@example.com');
    const patch = buildPatch(
      fields({ contactEmail: 'fixed@example.com' }),
      [planned],
      'en-US',
    );

    expect(patch.operations).toEqual([]);
    expect(patch.applied).toEqual([]);
    expect(patch.changedSincePlan).toEqual([planned]);
  });

  it('ignores skipped actions', () => {
    const patch = buildPatch(
      fields({ contactEmail: 'wrong@example.com' }),
      [
        {
          ...action('contactEmail', null, 'wrong@example.com'),
          status: 'skip',
        },
      ],
      'en-US',
    );

    expect(patch.operations).toEqual([]);
  });
});

describe('invertActions', () => {
  it('turns restored fields into an undo plan', () => {
    const [undo] = invertActions([
      {
        field: 'contactEmail',
        status: 'restore',
        restoreTo: null,
        expected: 'wrong@example.com',
        current: 'wrong@example.com',
        authorChangedAt: '2026-10-02T22:11:00.000Z',
      },
    ]);

    expect(undo).toMatchObject({
      status: 'restore',
      restoreTo: 'wrong@example.com',
      expected: null,
    });
    expect(buildPatch({}, [undo!], 'en-US').operations).toEqual([
      {
        op: 'add',
        path: '/fields/contactEmail',
        value: { 'en-US': 'wrong@example.com' },
      },
    ]);
  });
});
