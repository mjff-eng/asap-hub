import { route, stringParser } from 'typesafe-routes';

const interestGroup = (() => {
  const overview = route('/overview', {}, {});

  return route(
    '/:interestGroupId',
    { interestGroupId: stringParser },
    { overview },
  );
})();

const interestGroups = route('/interest-groups', {}, { interestGroup });

export default interestGroups;
