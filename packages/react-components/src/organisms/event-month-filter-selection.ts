import { eachYearOfInterval, getYear } from 'date-fns';

export type EventMonthFilterSelection = ReadonlySet<string>;

export const yearKey = (year: number): string => `${year}`;

export const monthKey = (year: number, month: number): string =>
  `${year}-${String(month + 1).padStart(2, '0')}`;

export const isSelectionKey = (key: string): boolean =>
  /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(key);

const isMonthOfYear = (key: string, year: number) =>
  key.startsWith(`${yearKey(year)}-`);

export const hasSelectionInYear = (
  selection: EventMonthFilterSelection,
  year: number,
): boolean =>
  [...selection].some(
    (key) => key === yearKey(year) || isMonthOfYear(key, year),
  );

export const toggleMonth = (
  selection: EventMonthFilterSelection,
  year: number,
  month: number,
): EventMonthFilterSelection => {
  const key = monthKey(year, month);
  const next = new Set(selection);
  next.delete(yearKey(year));
  if (selection.has(key)) {
    next.delete(key);
  } else {
    next.add(key);
  }
  return next;
};

export const toggleYear = (
  selection: EventMonthFilterSelection,
  year: number,
): EventMonthFilterSelection => {
  const key = yearKey(year);
  const next = new Set(
    [...selection].filter((item) => !isMonthOfYear(item, year)),
  );
  if (selection.has(key)) {
    next.delete(key);
  } else {
    next.add(key);
  }
  return next;
};

const yearOf = (key: string) => Number(key.slice(0, 4));

/**
 * Derives the counts the month filter shows from the events per month
 * (`YYYY-MM`): the events per year since `firstYear`, zero-filled up to the
 * current year, e.g. `{ 2020: 0, …, 2026: 27 }`, and the events per month of
 * `year` by month index, e.g. `{ 0: 7, 3: 10 }`.
 */
export const getEventMonthFilterCounts = (
  eventsPerMonth: Readonly<Record<string, number>>,
  year: number,
  firstYear: number,
): {
  yearCounts: Record<number, number>;
  monthCounts: Partial<Record<number, number>>;
} => {
  const years = eachYearOfInterval({
    start: new Date(firstYear, 0),
    end: new Date(),
  }).map(getYear);
  const months = Object.entries(eventsPerMonth);

  return {
    yearCounts: months.reduce<Record<number, number>>(
      (counts, [month, count]) => ({
        ...counts,
        [yearOf(month)]: (counts[yearOf(month)] ?? 0) + count,
      }),
      Object.fromEntries(years.map((listYear) => [listYear, 0])),
    ),
    monthCounts: Object.fromEntries(
      months
        .filter(([month]) => yearOf(month) === year)
        .map(([month, count]) => [Number(month.slice(5, 7)) - 1, count]),
    ),
  };
};
