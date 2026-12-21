import {
  getCurrentAndFormerLabs,
  getCurrentLabs,
  isCurrentLabMembership,
} from '../../src/utils/lab-membership';

const today = new Date('2026-06-15T10:30:00.000Z');

describe('isCurrentLabMembership', () => {
  it.each`
    description                           | startDate                     | endDate                       | expected
    ${'started in the past, no end date'} | ${'2025-01-01T00:00:00.000Z'} | ${null}                       | ${true}
    ${'started today, no end date'}       | ${'2026-06-15T00:00:00.000Z'} | ${null}                       | ${true}
    ${'started today, date-only value'}   | ${'2026-06-15'}               | ${undefined}                  | ${true}
    ${'starts tomorrow'}                  | ${'2026-06-16T00:00:00.000Z'} | ${null}                       | ${false}
    ${'ends tomorrow'}                    | ${'2025-01-01T00:00:00.000Z'} | ${'2026-06-16T00:00:00.000Z'} | ${true}
    ${'ends today'}                       | ${'2025-01-01T00:00:00.000Z'} | ${'2026-06-15T00:00:00.000Z'} | ${false}
    ${'ended in the past'}                | ${'2025-01-01T00:00:00.000Z'} | ${'2026-01-01T00:00:00.000Z'} | ${false}
    ${'starts and ends in the future'}    | ${'2026-07-01T00:00:00.000Z'} | ${'2026-08-01T00:00:00.000Z'} | ${false}
    ${'has no start date'}                | ${null}                       | ${null}                       | ${false}
  `(
    'returns $expected when it $description',
    ({ startDate, endDate, expected }) => {
      expect(isCurrentLabMembership({ startDate, endDate }, today)).toBe(
        expected,
      );
    },
  );

  it('returns false when the membership is missing', () => {
    expect(isCurrentLabMembership(null, today)).toBe(false);
    expect(isCurrentLabMembership(undefined, today)).toBe(false);
  });

  it('uses the current date by default', () => {
    jest.useFakeTimers().setSystemTime(today);

    expect(
      isCurrentLabMembership({ startDate: '2026-06-15T00:00:00.000Z' }),
    ).toBe(true);
    expect(
      isCurrentLabMembership({ startDate: '2026-06-16T00:00:00.000Z' }),
    ).toBe(false);

    jest.useRealTimers();
  });
});

describe('getCurrentLabs', () => {
  const lab = (id: string) => ({ sys: { id }, name: `Lab ${id}` });

  it('returns the labs of the current memberships only', () => {
    expect(
      getCurrentLabs(
        {
          items: [
            { startDate: '2025-01-01T00:00:00.000Z', lab: lab('current') },
            {
              startDate: '2025-01-01T00:00:00.000Z',
              endDate: '2026-01-01T00:00:00.000Z',
              lab: lab('ended'),
            },
            { startDate: '2027-01-01T00:00:00.000Z', lab: lab('future') },
          ],
        },
        today,
      ),
    ).toEqual([lab('current')]);
  });

  it('skips empty memberships and memberships without a lab', () => {
    expect(
      getCurrentLabs(
        {
          items: [
            null,
            { startDate: '2025-01-01T00:00:00.000Z', lab: null },
            { startDate: '2025-01-01T00:00:00.000Z', lab: lab('1') },
          ],
        },
        today,
      ),
    ).toEqual([lab('1')]);
  });

  it('returns a lab once when it has more than one current membership', () => {
    expect(
      getCurrentLabs(
        {
          items: [
            { startDate: '2025-01-01T00:00:00.000Z', lab: lab('1') },
            { startDate: '2026-01-01T00:00:00.000Z', lab: lab('1') },
          ],
        },
        today,
      ),
    ).toEqual([lab('1')]);
  });

  it('returns an empty list when the collection is missing', () => {
    expect(getCurrentLabs(null, today)).toEqual([]);
    expect(getCurrentLabs(undefined, today)).toEqual([]);
  });
});

describe('getCurrentAndFormerLabs', () => {
  const lab = (id: string) => ({ sys: { id }, name: `Lab ${id}` });

  it('returns current labs without an end date and former labs with one', () => {
    expect(
      getCurrentAndFormerLabs(
        {
          items: [
            { startDate: '2025-01-01T00:00:00.000Z', lab: lab('current') },
            {
              startDate: '2025-01-01T00:00:00.000Z',
              endDate: '2026-07-01T00:00:00.000Z',
              lab: lab('ending'),
            },
            {
              startDate: '2025-01-01T00:00:00.000Z',
              endDate: '2026-01-01T00:00:00.000Z',
              lab: lab('ended'),
            },
            {
              startDate: '2025-01-01T00:00:00.000Z',
              endDate: '2026-06-15T00:00:00.000Z',
              lab: lab('ended-today'),
            },
            { endDate: '2026-01-01T00:00:00.000Z', lab: lab('no-start') },
            { startDate: '2027-01-01T00:00:00.000Z', lab: lab('future') },
            { lab: lab('no-dates') },
            null,
            { startDate: '2025-01-01T00:00:00.000Z', lab: null },
          ],
        },
        today,
      ),
    ).toEqual([
      { lab: lab('current') },
      { lab: lab('ending') },
      { lab: lab('ended'), endDate: '2026-01-01T00:00:00.000Z' },
      { lab: lab('ended-today'), endDate: '2026-06-15T00:00:00.000Z' },
      { lab: lab('no-start'), endDate: '2026-01-01T00:00:00.000Z' },
    ]);
  });

  it('lists a lab as current when it has both an ended and a current membership', () => {
    const memberships = [
      {
        startDate: '2020-01-01T00:00:00.000Z',
        endDate: '2021-01-01T00:00:00.000Z',
        lab: lab('1'),
      },
      { startDate: '2025-01-01T00:00:00.000Z', lab: lab('1') },
    ];

    expect(getCurrentAndFormerLabs({ items: memberships }, today)).toEqual([
      { lab: lab('1') },
    ]);
    expect(
      getCurrentAndFormerLabs({ items: [...memberships].reverse() }, today),
    ).toEqual([{ lab: lab('1') }]);
  });

  it('keeps the latest end date when a lab has more than one ended membership', () => {
    expect(
      getCurrentAndFormerLabs(
        {
          items: [
            {
              startDate: '2022-01-01T00:00:00.000Z',
              endDate: '2023-01-01T00:00:00.000Z',
              lab: lab('1'),
            },
            {
              startDate: '2020-01-01T00:00:00.000Z',
              endDate: '2021-01-01T00:00:00.000Z',
              lab: lab('1'),
            },
          ],
        },
        today,
      ),
    ).toEqual([{ lab: lab('1'), endDate: '2023-01-01T00:00:00.000Z' }]);
  });

  it('returns an empty list when the collection is missing', () => {
    expect(getCurrentAndFormerLabs(null, today)).toEqual([]);
    expect(getCurrentAndFormerLabs(undefined, today)).toEqual([]);
  });
});
