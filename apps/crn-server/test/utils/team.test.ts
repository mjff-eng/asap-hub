import { parseIsAsapTeam } from '../../src/utils/team';

describe('parseIsAsapTeam', () => {
  it('is true when About ASAP links the team', () => {
    expect(
      parseIsAsapTeam({ linkedFrom: { discoverCollection: { total: 1 } } }),
    ).toBe(true);
  });

  it('is false when no About ASAP entry links the team', () => {
    expect(
      parseIsAsapTeam({ linkedFrom: { discoverCollection: { total: 0 } } }),
    ).toBe(false);
  });

  it('is false when the link data is missing', () => {
    expect(parseIsAsapTeam({ linkedFrom: null })).toBe(false);
    expect(parseIsAsapTeam(null)).toBe(false);
    expect(parseIsAsapTeam(undefined)).toBe(false);
  });
});
