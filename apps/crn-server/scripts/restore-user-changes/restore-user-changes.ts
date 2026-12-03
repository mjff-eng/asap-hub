import fs from 'fs';
import path from 'path';
import { createClient, Environment, Space } from 'contentful-management';
import {
  buildPatch,
  decideEntry,
  EntryDecision,
  FieldAction,
  Fields,
  invertActions,
  Version,
  Window,
} from './decide';

/**
 * One-off restore for ASAP-1851: undoes the user profile edits one Contentful
 * account made in a time window, field by field, and only where nobody has
 * changed that field since.
 *
 * Run from apps/crn-server with CONTENTFUL_MANAGEMENT_ACCESS_TOKEN and
 * CONTENTFUL_SPACE_ID set.
 *
 * 1. Plan (read-only). Reads version history, so point it at the environment
 *    that has the history (Production):
 *    yarn restore:user-changes plan --history-env=Production --author=<user id> \
 *      --from=<ISO time> --to=<ISO time> --out=<folder outside the repo>
 *
 * 2. Apply. Dry run unless --apply is passed. Writes only to CONTENTFUL_ENV_ID,
 *    backs up every entry before changing it and writes an undo plan:
 *    CONTENTFUL_ENV_ID=<env> yarn restore:user-changes apply \
 *      --plan=<folder>/plan.json --out=<folder> [--apply]
 *
 * To undo, run apply with the undo plan it wrote.
 */

const CONTENT_TYPE = 'users';
const LOCALE = 'en-US';
const EXCLUDED_FIELDS = ['lastUpdated', 'orcidLastModifiedDate', 'teams'];
const SNAPSHOT_PAGE = 10;
const CONCURRENCY = 4;

type PlannedEntry = EntryDecision & {
  id: string;
  name: string;
  email: string;
};

type PlanFile = {
  spaceId: string;
  historyEnvironment: string;
  createdAt: string;
  window: Window;
  authorNames: Record<string, string>;
  entries: PlannedEntry[];
};

const args = Object.fromEntries(
  process.argv
    .slice(3)
    .map((arg) => arg.replace(/^--/, '').split('='))
    .map(([key, ...value]) => [key, value.length ? value.join('=') : 'true']),
) as Record<string, string | undefined>;

const required = (name: string, value: string | undefined): string => {
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
};

const getSpace = async () => {
  const client = createClient({
    accessToken: required(
      'CONTENTFUL_MANAGEMENT_ACCESS_TOKEN',
      process.env.CONTENTFUL_MANAGEMENT_ACCESS_TOKEN,
    ),
  });
  const space = await client.getSpace(
    required('CONTENTFUL_SPACE_ID', process.env.CONTENTFUL_SPACE_ID),
  );
  console.log(`Space: ${space.name} (${space.sys.id})`);
  return space;
};

const inPool = async <T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> => {
  const results: R[] = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index]!, index);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, run));
  return results;
};

const csvCell = (value: unknown) => {
  const text =
    value === null || value === undefined
      ? ''
      : typeof value === 'string'
        ? value
        : JSON.stringify(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const writeCsv = (file: string, header: string[], rows: unknown[][]) =>
  fs.writeFileSync(
    file,
    [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n'),
  );

const fetchVersionsSince = async (
  environment: Environment,
  entryId: string,
  since: string,
): Promise<Version[]> => {
  const versions: Version[] = [];
  for (let skip = 0; ; skip += SNAPSHOT_PAGE) {
    const page = await environment.getEntrySnapshots(entryId, {
      limit: SNAPSHOT_PAGE,
      skip,
    });
    const times = page.items.map((item) => item.sys.createdAt);
    if (times.some((time, index) => index > 0 && time > times[index - 1]!)) {
      throw new Error(`Snapshots for ${entryId} are not newest first`);
    }
    versions.push(
      ...page.items.map((item) => ({
        createdAt: item.sys.createdAt,
        createdBy: item.sys.createdBy?.sys.id ?? '',
        fields: item.snapshot.fields as Fields,
      })),
    );
    if (page.items.length < SNAPSHOT_PAGE || times[times.length - 1]! < since) {
      return versions;
    }
  }
};

const resolveNames = async (space: Space, ids: string[]) => {
  const names: Record<string, string> = {};
  for (const id of ids) {
    try {
      const user = await space.getSpaceUser(id);
      names[id] = `${user.firstName} ${user.lastName}`;
    } catch {
      names[id] = id;
    }
  }
  return names;
};

const plan = async () => {
  const space = await getSpace();
  const historyEnvironment = required('--history-env', args['history-env']);
  const window: Window = {
    authorId: required('--author', args.author),
    from: new Date(required('--from', args.from)).toISOString(),
    to: new Date(required('--to', args.to)).toISOString(),
    excludedFields: EXCLUDED_FIELDS,
    locale: LOCALE,
  };
  const out = required('--out', args.out);
  fs.mkdirSync(out, { recursive: true });
  const environment = await space.getEnvironment(historyEnvironment);
  console.log(`Reading history from ${historyEnvironment}`, window);

  const candidates = [];
  for (let skip = 0; ; skip += 1000) {
    const page = await environment.getEntries({
      content_type: CONTENT_TYPE,
      'sys.updatedAt[gte]': window.from,
      select: 'sys',
      limit: 1000,
      skip,
    });
    candidates.push(...page.items);
    if (skip + page.items.length >= page.total) break;
  }
  console.log(`${candidates.length} entries changed since ${window.from}`);

  const decided = await inPool(candidates, async (entry, index) => {
    if (index % 100 === 0) console.log(`  ${index}/${candidates.length}`);
    const versions = await fetchVersionsSince(
      environment,
      entry.sys.id,
      window.from,
    );
    const { sys } = entry;
    const decision = decideEntry(
      versions,
      {
        archived: !!sys.archivedVersion,
        published: !!sys.publishedVersion,
        hasDraft:
          !!sys.publishedVersion && sys.version > sys.publishedVersion + 1,
      },
      window,
    );
    const latest = versions.sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    )[0];
    const value = (field: string) =>
      (latest?.fields[field]?.[LOCALE] as string | undefined) ?? '';
    return {
      id: sys.id,
      name: `${value('firstName')} ${value('lastName')}`.trim(),
      email: value('email'),
      ...decision,
    };
  });
  const entries = decided.filter(
    (entry) => entry.fields.length > 0 || entry.skipReason,
  );
  const authorIds = [
    window.authorId,
    ...entries.flatMap((entry) =>
      entry.fields.flatMap((field) => field.changedAfterBy ?? []),
    ),
  ];
  const authorNames = await resolveNames(space, [...new Set(authorIds)]);

  const planFile: PlanFile = {
    spaceId: space.sys.id,
    historyEnvironment,
    createdAt: new Date().toISOString(),
    window,
    authorNames,
    entries,
  };
  fs.writeFileSync(
    path.join(out, 'plan.json'),
    JSON.stringify(planFile, null, 2),
  );
  writeCsv(
    path.join(out, 'plan.csv'),
    [
      'Name',
      'Login email',
      'Entry ID',
      'Field',
      'Action',
      'Restore to',
      'Value set by author',
      'Current value',
      'Author changed it at (UTC)',
      'Changed after by',
      'Changed after at (UTC)',
      'Entry skipped because',
    ],
    entries.flatMap((entry) =>
      entry.fields.map((field) => [
        entry.name,
        entry.email,
        entry.id,
        field.field,
        field.status,
        field.restoreTo,
        field.expected,
        field.current,
        field.authorChangedAt,
        field.changedAfterBy ? authorNames[field.changedAfterBy] : '',
        field.changedAfterAt,
        entry.skipReason,
      ]),
    ),
  );

  const actions = entries.flatMap((entry) => entry.fields);
  console.log({
    entriesChangedByAuthor: entries.length,
    entriesSkipped: entries.filter((entry) => entry.skipReason).length,
    fieldsToRestore: actions.filter((a) => a.status === 'restore').length,
    fieldsChangedSince: actions.filter((a) => a.changedAfterBy).length,
    byField: actions.reduce<Record<string, number>>(
      (counts, a) => ({ ...counts, [a.field]: (counts[a.field] ?? 0) + 1 }),
      {},
    ),
  });
  console.log(`Plan written to ${out}`);
};

type ApplyResult = {
  id: string;
  name: string;
  outcome:
    | 'restored'
    | 'would restore'
    | 'nothing to restore'
    | 'entry not safe to change'
    | 'failed';
  restored: FieldAction[];
  changedSincePlan: FieldAction[];
  error?: string;
};

const apply = async () => {
  const space = await getSpace();
  const targetEnvironment = required(
    'CONTENTFUL_ENV_ID',
    process.env.CONTENTFUL_ENV_ID,
  );
  const planFile = JSON.parse(
    fs.readFileSync(required('--plan', args.plan), 'utf8'),
  ) as PlanFile;
  if (planFile.spaceId !== space.sys.id) {
    throw new Error(`Plan is for space ${planFile.spaceId}`);
  }
  const write = args.apply === 'true';
  const out = required('--out', args.out);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(out, `backup-${targetEnvironment}-${stamp}`);
  if (write) fs.mkdirSync(backupDir, { recursive: true });
  const environment = await space.getEnvironment(targetEnvironment);
  console.log(
    `${write ? 'APPLYING to' : 'Dry run against'} ${targetEnvironment}`,
  );

  const toApply = planFile.entries.filter((entry) =>
    entry.fields.some((field) => field.status === 'restore'),
  );
  const results = await inPool(
    toApply,
    async (planned): Promise<ApplyResult> => {
      const base = { id: planned.id, name: planned.name };
      try {
        const entry = await environment.getEntry(planned.id);
        const { sys } = entry;
        const safe =
          !sys.archivedVersion &&
          !!sys.publishedVersion &&
          sys.version === sys.publishedVersion + 1;
        if (!safe) {
          return {
            ...base,
            outcome: 'entry not safe to change',
            restored: [],
            changedSincePlan: [],
          };
        }
        const patch = buildPatch(
          entry.fields as Fields,
          planned.fields,
          planFile.window.locale,
        );
        if (patch.operations.length === 0) {
          return {
            ...base,
            outcome: 'nothing to restore',
            restored: [],
            changedSincePlan: patch.changedSincePlan,
          };
        }
        if (!write) {
          return {
            ...base,
            outcome: 'would restore',
            restored: patch.applied,
            changedSincePlan: patch.changedSincePlan,
          };
        }
        fs.writeFileSync(
          path.join(backupDir, `${planned.id}.json`),
          JSON.stringify(entry.toPlainObject(), null, 2),
        );
        const patched = await entry.patch(
          patch.operations as Parameters<typeof entry.patch>[0],
        );
        await patched.publish();
        return {
          ...base,
          outcome: 'restored',
          restored: patch.applied,
          changedSincePlan: patch.changedSincePlan,
        };
      } catch (error) {
        return {
          ...base,
          outcome: 'failed',
          restored: [],
          changedSincePlan: [],
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  );

  const resultFile = path.join(
    out,
    `${write ? 'apply' : 'dry-run'}-${targetEnvironment}-${stamp}`,
  );
  fs.writeFileSync(`${resultFile}.json`, JSON.stringify(results, null, 2));
  writeCsv(
    `${resultFile}.csv`,
    [
      'Name',
      'Entry ID',
      'Outcome',
      'Fields restored',
      'Changed since plan',
      'Error',
    ],
    results.map((result) => [
      result.name,
      result.id,
      result.outcome,
      result.restored.map((field) => field.field).join(' '),
      result.changedSincePlan.map((field) => field.field).join(' '),
      result.error,
    ]),
  );
  if (write) {
    const undo: PlanFile = {
      ...planFile,
      createdAt: new Date().toISOString(),
      entries: results
        .filter((result) => result.outcome === 'restored')
        .map((result) => ({
          ...planFile.entries.find((entry) => entry.id === result.id)!,
          skipReason: undefined,
          fields: invertActions(result.restored),
        })),
    };
    fs.writeFileSync(
      path.join(out, `undo-plan-${targetEnvironment}-${stamp}.json`),
      JSON.stringify(undo, null, 2),
    );
  }
  console.log(
    results.reduce<Record<string, number>>(
      (counts, result) => ({
        ...counts,
        [result.outcome]: (counts[result.outcome] ?? 0) + 1,
      }),
      {},
    ),
  );
  console.log(`Results written to ${resultFile}.csv`);
};

const commands: Record<string, () => Promise<void>> = { plan, apply };
const run = commands[process.argv[2] ?? ''];
if (!run) {
  console.error('Usage: restore-user-changes plan|apply [options]');
  process.exit(1);
}
run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
