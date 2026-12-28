import {
  interestGroupLeaderRole,
  isInterestGroupLeaderRole,
} from '../../src/gp2/interest-group';

describe('Interest Group Model', () => {
  describe('Leader Role', () => {
    it.each(interestGroupLeaderRole)(
      'should return true when role is %s',
      (role) => {
        expect(isInterestGroupLeaderRole(role)).toEqual(true);
      },
    );

    it.each(['not-a-role', null, undefined])(
      'should return false when role is %s',
      (role) => {
        expect(isInterestGroupLeaderRole(role)).toEqual(false);
      },
    );
  });
});
