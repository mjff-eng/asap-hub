import { isDeepStrictEqual } from 'util';

export type Fields = Record<string, Record<string, unknown> | undefined>;

export type Version = {
  createdAt: string;
  createdBy: string;
  fields: Fields;
};

export type Window = {
  authorId: string;
  from: string;
  to: string;
  excludedFields: string[];
  locale: string;
};

export type EntryState = {
  archived: boolean;
  published: boolean;
  hasDraft: boolean;
};

export type FieldAction = {
  field: string;
  status: 'restore' | 'skip';
  restoreTo: unknown;
  expected: unknown;
  current: unknown;
  authorChangedAt: string;
  changedAfterBy?: string;
  changedAfterAt?: string;
};

export type EntryDecision = {
  skipReason?: 'archived' | 'unpublished' | 'draft' | 'no earlier version';
  fields: FieldAction[];
};

export const fieldValue = (
  fields: Fields | undefined,
  field: string,
  locale: string,
): unknown => fields?.[field]?.[locale] ?? null;

const isAuthored = (version: Version, window: Window) =>
  version.createdBy === window.authorId &&
  version.createdAt >= window.from &&
  version.createdAt <= window.to;

const changedFields = (previous: Version, next: Version, locale: string) =>
  [...new Set([...Object.keys(previous.fields), ...Object.keys(next.fields)])]
    .filter(
      (field) =>
        !isDeepStrictEqual(
          fieldValue(previous.fields, field, locale),
          fieldValue(next.fields, field, locale),
        ),
    )
    .sort();

export const decideEntry = (
  unsortedVersions: Version[],
  state: EntryState,
  window: Window,
): EntryDecision => {
  const versions = [...unsortedVersions].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
  const authored = versions
    .map((version, index) => (isAuthored(version, window) ? index : -1))
    .filter((index) => index >= 0);

  if (authored.length === 0) {
    return { fields: [] };
  }
  if (authored[0] === 0) {
    return { skipReason: 'no earlier version', fields: [] };
  }

  const changes = versions.map((version, index) =>
    index === 0
      ? []
      : changedFields(versions[index - 1]!, version, window.locale),
  );
  const latest = versions[versions.length - 1]!;
  const touchedByAuthor = [
    ...new Set(authored.flatMap((index) => changes[index]!)),
  ]
    .filter((field) => !window.excludedFields.includes(field))
    .sort();

  const fields = touchedByAuthor.flatMap((field): FieldAction[] => {
    const authorChanges = authored.filter((index) =>
      changes[index]!.includes(field),
    );
    const first = authorChanges[0]!;
    const last = authorChanges[authorChanges.length - 1]!;
    const restoreTo = fieldValue(
      versions[first - 1]!.fields,
      field,
      window.locale,
    );
    const expected = fieldValue(versions[last]!.fields, field, window.locale);
    if (isDeepStrictEqual(restoreTo, expected)) {
      return [];
    }
    const otherChange = versions.find(
      (_, index) =>
        index > first &&
        !authored.includes(index) &&
        changes[index]!.includes(field),
    );
    return [
      {
        field,
        status: otherChange ? 'skip' : 'restore',
        restoreTo,
        expected,
        current: fieldValue(latest.fields, field, window.locale),
        authorChangedAt: versions[first]!.createdAt,
        ...(otherChange
          ? {
              changedAfterBy: otherChange.createdBy,
              changedAfterAt: otherChange.createdAt,
            }
          : {}),
      },
    ];
  });

  const skipReason = state.archived
    ? 'archived'
    : !state.published
      ? 'unpublished'
      : state.hasDraft
        ? 'draft'
        : undefined;

  if (skipReason) {
    return {
      skipReason,
      fields: fields.map((action) => ({ ...action, status: 'skip' })),
    };
  }
  return { fields };
};

export type PatchOperation =
  | { op: 'add' | 'replace'; path: string; value: unknown }
  | { op: 'remove'; path: string };

export type PatchPlan = {
  operations: PatchOperation[];
  applied: FieldAction[];
  changedSincePlan: FieldAction[];
};

export const buildPatch = (
  currentFields: Fields,
  actions: FieldAction[],
  locale: string,
): PatchPlan => {
  const toRestore = actions.filter((action) => action.status === 'restore');
  const changedSincePlan = toRestore.filter(
    (action) =>
      !isDeepStrictEqual(
        fieldValue(currentFields, action.field, locale),
        action.expected,
      ),
  );
  const applied = toRestore.filter(
    (action) => !changedSincePlan.includes(action),
  );
  const operations = applied.map(({ field, restoreTo }): PatchOperation => {
    const localised = currentFields[field];
    const otherLocales = Object.keys(localised ?? {}).filter(
      (key) => key !== locale,
    );
    if (restoreTo === null) {
      return otherLocales.length > 0
        ? { op: 'remove', path: `/fields/${field}/${locale}` }
        : { op: 'remove', path: `/fields/${field}` };
    }
    return localised
      ? {
          op: locale in localised ? 'replace' : 'add',
          path: `/fields/${field}/${locale}`,
          value: restoreTo,
        }
      : { op: 'add', path: `/fields/${field}`, value: { [locale]: restoreTo } };
  });
  return { operations, applied, changedSincePlan };
};

export const invertActions = (actions: FieldAction[]): FieldAction[] =>
  actions.map((action) => ({
    ...action,
    status: 'restore',
    restoreTo: action.expected,
    expected: action.restoreTo,
    current: action.restoreTo,
  }));
