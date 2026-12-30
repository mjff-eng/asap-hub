import {
  parseContentfulCalendarInterestGroups,
  parseContentfulWorkingGroupsProjects,
} from '../../../src/data-providers/transformers';

describe('parseContentfulWorkingGroupsProjects', () => {
  test('should parse working groups and projects', () => {
    const calendar = {
      linkedFrom: {
        workingGroupsCollection: {
          items: [
            {
              sys: { id: 'working-group-id' },
              title: 'working group title',
            },
          ],
        },
        projectsCollection: {
          items: [
            {
              sys: { id: 'project-id' },
              title: 'project title',
            },
          ],
        },
      },
    };

    expect(parseContentfulWorkingGroupsProjects(calendar)).toEqual({
      workingGroups: [
        {
          id: 'working-group-id',
          title: 'working group title',
        },
      ],
      projects: [
        {
          id: 'project-id',
          title: 'project title',
        },
      ],
    });
  });

  test('should return empty arrays for working groups and projects if calendar is undefined', () => {
    expect(parseContentfulWorkingGroupsProjects()).toEqual({
      workingGroups: [],
      projects: [],
    });
  });
});

describe('parseContentfulCalendarInterestGroups', () => {
  test('should parse the interest groups', () => {
    const calendar = {
      linkedFrom: {
        interestGroupsCollection: {
          items: [
            { sys: { id: 'interest-group-id' }, title: 'interest group title' },
            { sys: { id: 'untitled-interest-group-id' }, title: null },
          ],
        },
      },
    };

    expect(parseContentfulCalendarInterestGroups(calendar)).toEqual({
      interestGroups: [
        { id: 'interest-group-id', title: 'interest group title' },
        { id: 'untitled-interest-group-id', title: '' },
      ],
    });
  });

  test('should return no interest groups if calendar is undefined', () => {
    expect(parseContentfulCalendarInterestGroups()).toEqual({
      interestGroups: [],
    });
  });
});
