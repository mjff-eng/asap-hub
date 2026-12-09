import { route, stringParser } from 'typesafe-routes';

const interestGroup = route(
  '/:interestGroupId',
  { interestGroupId: stringParser },
  {},
);

const interestGroups = route('/interest-groups', {}, { interestGroup });

export default interestGroups;
