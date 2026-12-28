import { gp2 } from '@asap-hub/model';

const mockedInterestGroup: gp2.InterestGroupResponse = {
  id: '42',
  title: 'Interest Group Title',
  shortDescription: 'This is a short description of the interest group.',
  active: true,
  description: 'This is the full description of the interest group.',
  leaders: [
    {
      userId: '11',
      firstName: 'Tony',
      lastName: 'Stark',
      displayName: 'Tony Stark',
      role: 'Chair',
    },
  ],
  contactEmail: 'interest-group@example.com',
  googleDrive: 'https://drive.google.com/drive/folders/interest-group',
  projects: [
    { id: '7', title: 'Project Title', status: 'Active', membersCount: 4 },
  ],
  tags: [
    { id: '1', name: 'RNA' },
    { id: '2', name: 'Aging' },
  ],
  addedDate: '2026-01-01T00:00:00.000Z',
  publishDate: '2026-01-01T00:00:00.000Z',
};

export const createInterestGroupResponse = (
  overrides: Partial<gp2.InterestGroupResponse> = {},
): gp2.InterestGroupResponse => ({
  ...mockedInterestGroup,
  ...overrides,
});

export const createInterestGroupsResponse = (
  items = [createInterestGroupResponse()],
): gp2.ListInterestGroupResponse => ({
  items,
  total: items.length,
});
