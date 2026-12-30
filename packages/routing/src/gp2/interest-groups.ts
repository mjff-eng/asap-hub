import { route, stringParser } from 'typesafe-routes';

const interestGroup = (() => {
  const overview = route('/overview', {}, {});
  const upcoming = route('/upcoming', {}, {});
  const past = route('/past', {}, {});

  return route(
    '/:interestGroupId',
    { interestGroupId: stringParser },
    { overview, upcoming, past },
  );
})();

const interestGroups = route('/interest-groups', {}, { interestGroup });

export default interestGroups;
