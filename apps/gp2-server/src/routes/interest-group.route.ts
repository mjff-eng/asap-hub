import type { gp2 } from '@asap-hub/model';
import { Router } from 'express';
import InterestGroupController from '../controllers/interest-group.controller';
import { validateInterestGroupParameters } from '../validation/interest-group.validation';

export const interestGroupRouteFactory = (
  interestGroupController: InterestGroupController,
): Router => {
  const interestGroupRoutes = Router();

  interestGroupRoutes.get<
    { interestGroupId: string },
    gp2.InterestGroupResponse
  >('/interest-group/:interestGroupId', async (req, res) => {
    const { interestGroupId } = validateInterestGroupParameters(req.params);

    const interestGroup =
      await interestGroupController.fetchById(interestGroupId);

    res.json(interestGroup);
  });

  return interestGroupRoutes;
};
