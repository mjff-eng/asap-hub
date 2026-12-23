import {
  getEventMonthFilterCounts,
  hasSelectionInYear,
  isSelectionKey,
  monthKey,
  toggleMonth,
  toggleYear,
  yearKey,
} from '../event-month-filter-selection';

describe('keys', () => {
  it('formats a year key', () => {
    expect(yearKey(2026)).toBe('2026');
  });

  it('formats a month key with a 1-based, zero-padded month', () => {
    expect(monthKey(2026, 0)).toBe('2026-01');
    expect(monthKey(2026, 11)).toBe('2026-12');
  });

  it('recognises year and month keys only', () => {
    expect(['2026', '2026-01', '2026-12'].every(isSelectionKey)).toBe(true);
    expect(
      ['2026-13', '2026-1', '2026-01"', 'abc', ''].some(isSelectionKey),
    ).toBe(false);
  });
});

describe('hasSelectionInYear', () => {
  it('is true when a month of the year is selected', () => {
    expect(hasSelectionInYear(new Set(['2026-04']), 2026)).toBe(true);
  });

  it('is true when the whole year is selected', () => {
    expect(hasSelectionInYear(new Set(['2026']), 2026)).toBe(true);
  });

  it('is false when only other years are selected', () => {
    expect(hasSelectionInYear(new Set(['2025', '2025-01']), 2026)).toBe(false);
  });
});

describe('toggleMonth', () => {
  it('adds a month that is not selected', () => {
    expect(toggleMonth(new Set(['2026-01']), 2026, 3)).toEqual(
      new Set(['2026-01', '2026-04']),
    );
  });

  it('removes a month that is selected', () => {
    expect(toggleMonth(new Set(['2026-01', '2026-04']), 2026, 0)).toEqual(
      new Set(['2026-04']),
    );
  });

  it('clears the whole-year selection of the same year only', () => {
    expect(toggleMonth(new Set(['2026', '2025']), 2026, 0)).toEqual(
      new Set(['2025', '2026-01']),
    );
  });

  it('does not mutate the given selection', () => {
    const selection = new Set(['2026-01']);
    toggleMonth(selection, 2026, 3);
    expect(selection).toEqual(new Set(['2026-01']));
  });
});

describe('toggleYear', () => {
  it('selects the year and clears its months only', () => {
    expect(
      toggleYear(new Set(['2026-01', '2026-04', '2025-03']), 2026),
    ).toEqual(new Set(['2025-03', '2026']));
  });

  it('deselects a selected year', () => {
    expect(toggleYear(new Set(['2026', '2025']), 2026)).toEqual(
      new Set(['2025']),
    );
  });
});

describe('getEventMonthFilterCounts', () => {
  const currentYear = new Date().getFullYear();

  it('counts the events of every year since the first year', () => {
    const { yearCounts } = getEventMonthFilterCounts(
      { '2021-03': 2, '2021-07': 3, [`${currentYear}-01`]: 4 },
      currentYear,
      2020,
    );
    expect(yearCounts).toEqual({
      ...Object.fromEntries(
        Array.from({ length: currentYear - 2019 }, (_, i) => [2020 + i, 0]),
      ),
      2021: 5,
      [currentYear]: 4,
    });
  });

  describe('on a fixed date', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    const yearCountsOn = (
      now: Date,
      eventsPerMonth: Record<string, number>,
      firstYear: number,
    ) => {
      jest.useFakeTimers({ now });
      return getEventMonthFilterCounts(eventsPerMonth, 2026, firstYear)
        .yearCounts;
    };

    it('lists every year from the first year to the current one, zero-filled', () => {
      expect(yearCountsOn(new Date(2026, 5, 15), {}, 2021)).toEqual({
        2021: 0,
        2022: 0,
        2023: 0,
        2024: 0,
        2025: 0,
        2026: 0,
      });
    });

    it('lists only the current year when it is the first year', () => {
      expect(yearCountsOn(new Date(2026, 5, 15), {}, 2026)).toEqual({
        2026: 0,
      });
    });

    it('adds the new year on its first day and not before', () => {
      expect(
        Object.keys(yearCountsOn(new Date(2026, 11, 31, 23, 59, 59), {}, 2025)),
      ).toEqual(['2025', '2026']);
      expect(
        Object.keys(yearCountsOn(new Date(2027, 0, 1, 0, 0, 0), {}, 2025)),
      ).toEqual(['2025', '2026', '2027']);
    });

    it('still counts events from before the first year', () => {
      expect(
        yearCountsOn(
          new Date(2026, 5, 15),
          { '2019-05': 2, '2025-01': 1 },
          2025,
        ),
      ).toEqual({ 2019: 2, 2025: 1, 2026: 0 });
    });
  });

  it('counts the events of each month of the given year by month index', () => {
    const { monthCounts } = getEventMonthFilterCounts(
      { '2021-03': 2, '2021-12': 3, '2022-01': 4 },
      2021,
      2020,
    );
    expect(monthCounts).toEqual({ 2: 2, 11: 3 });
  });
});
