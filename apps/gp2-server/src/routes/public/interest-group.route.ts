import { Router, Response } from 'express';
import { gp2 as gp2Model } from '@asap-hub/model';
import { validateFetchPaginationOptions } from '@asap-hub/server-common';
import InterestGroupController from '../../controllers/interest-group.controller';

export const interestGroupRouteFactory = (
  interestGroupController: InterestGroupController,
): Router => {
  const interestGroupRoutes = Router();

  interestGroupRoutes.get(
    '/interest-groups',
    async (req, res: Response<gp2Model.ListPublicInterestGroupResponse>) => {
      const options = validateFetchPaginationOptions(req.query);

      const result = await interestGroupController.fetch(options);

      res.json({
        total: result.total,
        items: result.items.map(mapInterestGroupToPublicInterestGroup),
      });
    },
  );

  interestGroupRoutes.get(
    '/interest-groups/:interestGroupId',
    async (req, res: Response<gp2Model.PublicInterestGroupResponse>) => {
      const { interestGroupId } = req.params;

      const interestGroup =
        await interestGroupController.fetchById(interestGroupId);

      res.json(mapInterestGroupToPublicInterestGroup(interestGroup));
    },
  );

  return interestGroupRoutes;
};

const mapInterestGroupToPublicInterestGroup = (
  interestGroup: gp2Model.InterestGroupResponse,
): gp2Model.PublicInterestGroupResponse => ({
  id: interestGroup.id,
  title: interestGroup.title,
  shortDescription: interestGroup.shortDescription,
  active: interestGroup.active,
  description: interestGroup.description,
  calendar: interestGroup.calendar && {
    id: interestGroup.calendar.id,
    name: interestGroup.calendar.name,
  },
  leaders: interestGroup.leaders,
  contactEmail: interestGroup.contactEmail,
  projects: interestGroup.projects.map(({ id, title }) => ({ id, title })),
  tags: interestGroup.tags,
  addedDate: interestGroup.addedDate,
  publishDate: interestGroup.publishDate,
  lastModifiedDate: interestGroup.publishDate,
  systemPublishedVersion: interestGroup.systemPublishedVersion,
});
