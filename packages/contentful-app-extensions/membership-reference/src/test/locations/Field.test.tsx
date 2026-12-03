import '@testing-library/jest-dom';
import React, { useState } from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { FieldExtensionSDK, Entry } from '@contentful/app-sdk';
import {
  MultipleEntryReferenceEditor,
  CustomEntityCardProps,
  useEntity,
} from '@contentful/field-editor-reference';
import { useSDK, useAutoResizer } from '@contentful/react-apps-toolkit';
import Field, {
  CustomCard,
  isEnded,
  sortEndedLast,
} from '../../locations/Field';

jest.mock('@contentful/react-apps-toolkit', () => ({
  useSDK: jest.fn(),
  useAutoResizer: jest.fn(),
}));

jest.mock('@contentful/field-editor-reference', () => ({
  MultipleEntryReferenceEditor: jest.fn(),
  useEntity: jest.fn(),
}));

const mockBaseSdk = () => ({
  window: {
    startAutoResizer: jest.fn(),
  },
  space: {
    unpublishEntry: jest.fn(),
    deleteEntry: jest.fn(),
  },
  parameters: {
    instance: {
      entityName: 'team',
    },
  },
});

describe('Field component', () => {
  let sdk: jest.Mocked<FieldExtensionSDK>;

  beforeEach(() => {
    sdk = mockBaseSdk() as unknown as jest.Mocked<FieldExtensionSDK>;
    (useSDK as jest.Mock).mockReturnValue(sdk);
    (MultipleEntryReferenceEditor as jest.Mock).mockImplementation(() => (
      <p>MultipleEntryReferenceEditor</p>
    ));
  });

  it('enables automatic resizing', async () => {
    render(<Field />);
    expect(useAutoResizer).toHaveBeenCalled();
  });

  it('passes a custom card renderer to <MultipleEntryReferenceEditor />', async () => {
    render(<Field />);

    expect(MultipleEntryReferenceEditor).toHaveBeenCalled();
    expect(
      (MultipleEntryReferenceEditor as jest.Mock).mock.lastCall[0]
        .renderCustomCard,
    ).toEqual(CustomCard);
  });

  describe('CustomCard component', () => {
    describe.each`
      entityName
      ${'team'}
      ${'user'}
      ${'lab'}
      ${'contributingCohort'}
    `('common - $entityName', ({ entityName }) => {
      beforeEach(() => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName,
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);
      });

      it(`displays an error message if no ${entityName} is selected`, async () => {
        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Project Manager',
              },
              [entityName]: null,
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(
            screen.getByText(`No ${entityName} selected`),
          ).toBeInTheDocument();
        });
      });

      it('calls the `onEdit` handler in contentful to open the related entity when clicked', async () => {
        const props = {
          entity: {
            fields: {
              role: null,
              [entityName]: null,
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(
            screen.getByText(`No ${entityName} selected`),
          ).toBeInTheDocument();
        });
        fireEvent.click(screen.getByText(`No ${entityName} selected`));
        await waitFor(() => {
          expect(props.onEdit).toHaveBeenCalled();
        });
      });

      it('renders a remove button in the card menu', async () => {
        const props = {
          entity: {
            fields: {
              role: null,
              [entityName]: null,
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(
            screen.getByText(`No ${entityName} selected`),
          ).toBeInTheDocument();
        });
        fireEvent.click(screen.getByLabelText('Actions'));
        await waitFor(() => {
          expect(screen.getByText('Remove')).toBeVisible();
        });
      });

      it('unpublishes and deletes the entry when the remove button is clicked', async () => {
        const props = {
          entity: {
            fields: {
              role: null,
              [entityName]: null,
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(
            screen.getByText(`No ${entityName} selected`),
          ).toBeInTheDocument();
        });
        fireEvent.click(screen.getByLabelText('Actions'));
        fireEvent.click(screen.getByText('Remove'));
        await waitFor(() => {
          expect(sdk.space.unpublishEntry).toHaveBeenCalledWith(props.entity);
          expect(sdk.space.deleteEntry).toHaveBeenCalledWith(props.entity);
          expect(props.onRemove).toHaveBeenCalled();
        });
      });

      it('does not unpublish the entry when the remove button is clicked if the entry is unpublished', async () => {
        const props = {
          entity: {
            fields: {
              role: null,
              [entityName]: null,
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(
            screen.getByText(`No ${entityName} selected`),
          ).toBeInTheDocument();
        });
        fireEvent.click(screen.getByLabelText('Actions'));
        fireEvent.click(screen.getByText('Remove'));
        await waitFor(() => {
          expect(sdk.space.deleteEntry).toHaveBeenCalledWith(props.entity);
          expect(props.onRemove).toHaveBeenCalled();
          expect(sdk.space.unpublishEntry).not.toHaveBeenCalled();
        });
      });
    });

    describe('with entityName parameter equals team', () => {
      beforeEach(() => {
        (useEntity as jest.Mock).mockImplementation((type, id) => {
          if (id === 'team-1') {
            return {
              data: {
                fields: {
                  displayName: {
                    'en-US': 'My Team',
                  },
                },
              },
            };
          }
        });
      });

      it('loads team name from related entity and renders team name and role', async () => {
        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Project Manager',
              },
              team: {
                'en-US': {
                  sys: {
                    id: 'team-1',
                  },
                },
              },
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'team-1');
          expect(screen.getByText('My Team')).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
        });
      });

      it('adds an "inactive" badge if usr is inactive in the team', async () => {
        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Project Manager',
              },
              team: {
                'en-US': {
                  sys: {
                    id: 'team-1',
                  },
                },
              },
              inactiveSinceDate: {
                'en-US': '2020-01-01T12:00:00.000Z',
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'team-1');
          expect(screen.getByText('My Team')).toBeInTheDocument();
          expect(screen.getByText(/^Inactive since/)).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
        });
      });

      it('displays boolean field if parameter booleanFieldName is set and its value is true', async () => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName: 'team',
              showUserEmail: false,
              booleanFieldName: 'preliminaryDataShared',
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);

        (useEntity as jest.Mock).mockImplementation((type, id) => {
          if (id === 'team-1') {
            return {
              data: {
                fields: {
                  displayName: {
                    'en-US': 'My Team',
                  },
                  preliminaryDataShared: {
                    'en-US': true,
                  },
                },
              },
            };
          }
        });

        const props = {
          entity: {
            fields: {
              team: {
                'en-US': {
                  sys: {
                    id: 'team-1',
                  },
                  displayName: {
                    'en-US': 'My Team',
                  },
                },
              },
              preliminaryDataShared: {
                'en-US': true,
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'team-1');
          expect(screen.getByText('My Team')).toBeInTheDocument();
          expect(screen.getByText('Yes')).toBeInTheDocument();
        });
      });

      it('displays boolean field if parameter booleanFieldName is set and its value is false', async () => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName: 'team',
              showUserEmail: false,
              booleanFieldName: 'preliminaryDataShared',
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);

        (useEntity as jest.Mock).mockImplementation((type, id) => {
          if (id === 'team-1') {
            return {
              data: {
                fields: {
                  displayName: {
                    'en-US': 'My Team',
                  },
                  preliminaryDataShared: {
                    'en-US': false,
                  },
                },
              },
            };
          }
        });

        const props = {
          entity: {
            fields: {
              team: {
                'en-US': {
                  sys: {
                    id: 'team-1',
                  },
                  displayName: {
                    'en-US': 'My Team',
                  },
                },
              },
              preliminaryDataShared: {
                'en-US': false,
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'team-1');
          expect(screen.getByText('My Team')).toBeInTheDocument();
          expect(screen.getByText('No')).toBeInTheDocument();
        });
      });
    });

    describe('with entityName parameter equals user', () => {
      beforeEach(() => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName: 'user',
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);

        (useEntity as jest.Mock).mockImplementation((type, id) => {
          if (id === 'user-1') {
            return {
              data: {
                fields: {
                  firstName: {
                    'en-US': 'Jane',
                  },
                  lastName: {
                    'en-US': 'Doe',
                  },
                  email: {
                    'en-US': 'jane@doe.com',
                  },
                },
              },
            };
          }
        });
      });

      it('loads user name from related entity and renders user name, role and workstream role and does not render email if showUserEmail is not passed', async () => {
        const props = {
          entity: {
            fields: {
              workstreamRole: {
                'en-US': 'PM',
              },
              role: {
                'en-US': 'Project Manager',
              },
              user: {
                'en-US': {
                  sys: {
                    id: 'user-1',
                  },
                },
              },
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'user-1');
          expect(screen.getByText('Jane Doe')).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
          expect(screen.getByText('PM')).toBeInTheDocument();

          expect(screen.queryByText('jane@doe.com')).toBeNull();
        });
      });

      it('loads user email if parameter showUserEmail is true', async () => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName: 'user',
              showUserEmail: true,
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);

        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Project Manager',
              },
              user: {
                'en-US': {
                  sys: {
                    id: 'user-1',
                  },
                },
              },
              inactiveSinceDate: null,
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'user-1');
          expect(screen.getByText('Jane Doe')).toBeInTheDocument();
          expect(screen.getByText('jane@doe.com')).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
        });
      });
      it('adds an "inactive" badge if user is inactive', async () => {
        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Project Manager',
              },
              user: {
                'en-US': {
                  sys: {
                    id: 'user-1',
                  },
                },
              },
              inactiveSinceDate: {
                'en-US': '2020-01-01T12:00:00.000Z',
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'user-1');
          expect(screen.getByText('Jane Doe')).toBeInTheDocument();
          expect(screen.getByText(/^Inactive since/)).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
        });
      });
    });

    describe('with entityName parameter equals contributingCohort', () => {
      beforeEach(() => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName: 'contributingCohort',
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);

        (useEntity as jest.Mock).mockImplementation((type, id) => {
          if (id === 'contributing-cohort-1') {
            return {
              data: {
                fields: {
                  name: {
                    'en-US': 'My Contributing Cohort',
                  },
                },
              },
            };
          }
        });
      });

      it('loads contributing cohort name from related entity and renders contributing cohort name and role', async () => {
        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Lead',
              },
              contributingCohort: {
                'en-US': {
                  sys: {
                    id: 'contributing-cohort-1',
                  },
                },
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        expect(useEntity).toHaveBeenCalledWith(
          'Entry',
          'contributing-cohort-1',
        );
        expect(
          await screen.findByText('My Contributing Cohort'),
        ).toBeInTheDocument();
        expect(await screen.findByText('Lead')).toBeInTheDocument();
      });
    });

    describe('when entityName parameter equals projectMember', () => {
      beforeEach(() => {
        sdk = {
          ...mockBaseSdk(),
          parameters: {
            instance: {
              entityName: 'projectMember',
            },
          },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);

        (useEntity as jest.Mock).mockImplementation((_, id) => {
          if (id === 'user-1') {
            return {
              data: {
                fields: {
                  firstName: {
                    'en-US': 'Jane',
                  },
                  lastName: {
                    'en-US': 'Doe',
                  },
                  email: {
                    'en-US': 'jane@doe.com',
                  },
                },
                sys: {
                  contentType: {
                    sys: {
                      id: 'users',
                    },
                  },
                },
              },
            };
          }
          if (id === 'team-1') {
            return {
              data: {
                fields: {
                  displayName: {
                    'en-US': 'My Team',
                  },
                },
                sys: {
                  contentType: {
                    sys: {
                      id: 'teams',
                    },
                  },
                },
              },
            };
          }
        });
      });

      it('loads user name if related entity is user', async () => {
        const props = {
          entity: {
            fields: {
              role: {
                'en-US': 'Project Manager',
              },
              projectMember: {
                'en-US': {
                  sys: {
                    id: 'user-1',
                  },
                },
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'user-1');
          expect(screen.getByText('Jane Doe')).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
          expect(screen.queryByText('jane@doe.com')).toBeNull();
        });
      });

      it('loads team name if related entity is team', async () => {
        const props = {
          entity: {
            fields: {
              projectMember: {
                'en-US': {
                  sys: {
                    id: 'team-1',
                  },
                },
              },
            },
            sys: {
              type: 'Entry',
              publishedVersion: 1,
              version: 1,
            },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        } as unknown as CustomEntityCardProps;

        render(<CustomCard {...props} />);

        await waitFor(() => {
          expect(useEntity).toHaveBeenCalledWith('Entry', 'team-1');
          expect(screen.getByText('My Team')).toBeInTheDocument();
        });
      });
    });

    describe('with entityName parameter equals lab', () => {
      const labProps = (dates: { startDate?: string; endDate?: string }) =>
        ({
          entity: {
            fields: {
              role: { 'en-US': 'Co-PI' },
              lab: { 'en-US': { sys: { id: 'lab-1' } } },
              ...(dates.startDate
                ? { startDate: { 'en-US': dates.startDate } }
                : {}),
              ...(dates.endDate ? { endDate: { 'en-US': dates.endDate } } : {}),
            },
            sys: { type: 'Entry', publishedVersion: 1, version: 1 },
          },
          onEdit: jest.fn(),
          onRemove: jest.fn(),
        }) as unknown as CustomEntityCardProps;

      beforeEach(() => {
        sdk = {
          ...mockBaseSdk(),
          parameters: { instance: { entityName: 'lab' } },
        } as unknown as jest.Mocked<FieldExtensionSDK>;
        (useSDK as jest.Mock).mockReturnValue(sdk);
        (useEntity as jest.Mock).mockImplementation((_, id) =>
          id === 'lab-1'
            ? { data: { fields: { name: { 'en-US': 'My Lab' } } } }
            : undefined,
        );
      });

      it('renders lab name, role and start date for a current membership', async () => {
        render(<CustomCard {...labProps({ startDate: '2020-01-15' })} />);

        expect(await screen.findByText('My Lab')).toBeInTheDocument();
        expect(useEntity).toHaveBeenCalledWith('Entry', 'lab-1');
        expect(screen.getByText('Co-PI')).toBeInTheDocument();
        expect(
          screen.getByText('Start Date: Jan 15, 2020'),
        ).toBeInTheDocument();
        expect(screen.queryByText(/^End Date/)).toBeNull();
        expect(screen.queryByText('Ended')).toBeNull();
      });

      it('renders the end date and an "Ended" badge for an ended membership', async () => {
        render(
          <CustomCard
            {...labProps({ startDate: '2020-01-15', endDate: '2021-03-01' })}
          />,
        );

        expect(await screen.findByText('My Lab')).toBeInTheDocument();
        expect(
          screen.getByText('Start Date: Jan 15, 2020'),
        ).toBeInTheDocument();
        expect(screen.getByText('End Date: Mar 1, 2021')).toBeInTheDocument();
        expect(screen.getByText('Ended')).toBeInTheDocument();
      });

      it('renders the end date without the badge when it is in the future', async () => {
        render(
          <CustomCard
            {...labProps({ startDate: '2020-01-15', endDate: '2999-01-01' })}
          />,
        );

        expect(await screen.findByText('My Lab')).toBeInTheDocument();
        expect(screen.getByText('End Date: Jan 1, 2999')).toBeInTheDocument();
        expect(screen.queryByText('Ended')).toBeNull();
      });
    });

    describe.each`
      entityName         | linkedId    | name
      ${'team'}          | ${'team-1'} | ${'My Team'}
      ${'user'}          | ${'user-1'} | ${'Jane Doe'}
      ${'projectMember'} | ${'team-1'} | ${'My Team'}
    `(
      'lab dates on other entities - $entityName',
      ({ entityName, linkedId, name }) => {
        it('does not render start date, end date or the "Ended" badge', async () => {
          sdk = {
            ...mockBaseSdk(),
            parameters: { instance: { entityName } },
          } as unknown as jest.Mocked<FieldExtensionSDK>;
          (useSDK as jest.Mock).mockReturnValue(sdk);
          (useEntity as jest.Mock).mockReturnValue({
            data: {
              fields: {
                displayName: { 'en-US': 'My Team' },
                firstName: { 'en-US': 'Jane' },
                lastName: { 'en-US': 'Doe' },
              },
              sys: {
                contentType: { sys: { id: 'teams' } },
              },
            },
          });
          const props = {
            entity: {
              fields: {
                role: { 'en-US': 'Project Manager' },
                [entityName]: { 'en-US': { sys: { id: linkedId } } },
                inactiveSinceDate: { 'en-US': '2020-01-01T12:00:00.000Z' },
                startDate: { 'en-US': '2020-01-15' },
                endDate: { 'en-US': '2021-03-01' },
              },
              sys: { type: 'Entry', publishedVersion: 1, version: 1 },
            },
            onEdit: jest.fn(),
            onRemove: jest.fn(),
          } as unknown as CustomEntityCardProps;

          render(<CustomCard {...props} />);

          expect(await screen.findByText(name)).toBeInTheDocument();
          expect(screen.getByText('Project Manager')).toBeInTheDocument();
          expect(screen.getByText(/^Inactive since/)).toBeInTheDocument();
          expect(screen.queryByText(/^Start Date/)).toBeNull();
          expect(screen.queryByText(/^End Date/)).toBeNull();
          expect(screen.queryByText('Ended')).toBeNull();
        });
      },
    );
  });

  describe('link and create actions', () => {
    it('lets admins create a membership but not link an existing one', () => {
      render(<Field />);

      expect(
        (MultipleEntryReferenceEditor as jest.Mock).mock.lastCall[0].parameters
          .instance,
      ).toEqual(
        expect.objectContaining({
          showLinkEntityAction: false,
          showCreateEntityAction: true,
        }),
      );
    });
  });

  describe('ordering', () => {
    const link = (id: string) => ({
      sys: { type: 'Link', linkType: 'Entry', id },
    });
    const storedValue = [
      link('ended-1'),
      link('current-1'),
      link('ended-2'),
      link('current-2'),
    ];
    const mockLabSdk = () => {
      const base = mockBaseSdk();
      return {
        ...base,
        parameters: { instance: { entityName: 'lab' } },
        field: {
          id: 'labMemberships',
          getValue: jest.fn().mockReturnValue(storedValue),
          setValue: jest.fn(),
          onValueChanged: jest.fn().mockReturnValue(jest.fn()),
        },
        navigator: {
          onSlideInNavigation: jest.fn().mockReturnValue(jest.fn()),
        },
        cma: {
          entry: {
            getMany: jest.fn().mockResolvedValue({
              items: [
                {
                  sys: { id: 'ended-1' },
                  fields: { endDate: { 'en-US': '2020-01-01' } },
                },
                { sys: { id: 'current-1' }, fields: {} },
                {
                  sys: { id: 'ended-2' },
                  fields: { endDate: { 'en-US': '2021-01-01' } },
                },
                {
                  sys: { id: 'current-2' },
                  fields: { endDate: { 'en-US': '2999-01-01' } },
                },
              ],
            }),
          },
        },
      };
    };
    const editorSdk = () =>
      (MultipleEntryReferenceEditor as jest.Mock).mock.lastCall[0].sdk;
    const ids = (links: { sys: { id: string } }[]) =>
      links.map((item) => item.sys.id);

    it('lists current lab memberships first and ended ones after them', async () => {
      const labSdk = mockLabSdk();
      (useSDK as jest.Mock).mockReturnValue(labSdk);

      render(<Field />);

      expect(
        await screen.findByText('MultipleEntryReferenceEditor'),
      ).toBeInTheDocument();
      expect(labSdk.cma.entry.getMany).toHaveBeenCalledWith({
        query: {
          'sys.id[in]': 'ended-1,current-1,ended-2,current-2',
          limit: 4,
        },
      });
      expect(ids(editorSdk().field.getValue())).toEqual([
        'current-1',
        'current-2',
        'ended-1',
        'ended-2',
      ]);
      expect(editorSdk().field.id).toEqual('labMemberships');
    });

    it('sorts the values the editor receives on change and writes through to the field', async () => {
      const labSdk = mockLabSdk();
      (useSDK as jest.Mock).mockReturnValue(labSdk);

      render(<Field />);
      await screen.findByText('MultipleEntryReferenceEditor');

      const callback = jest.fn();
      editorSdk().field.onValueChanged(callback);
      const listener = labSdk.field.onValueChanged.mock.lastCall[0];
      listener([link('ended-2'), link('current-1')]);
      expect(ids(callback.mock.lastCall[0])).toEqual(['current-1', 'ended-2']);

      editorSdk().field.setValue([link('current-1')]);
      expect(labSdk.field.setValue).toHaveBeenCalledWith([link('current-1')]);
    });

    it('keeps the stored order when the memberships cannot be loaded', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      const labSdk = mockLabSdk();
      labSdk.cma.entry.getMany.mockRejectedValue(new Error('nope'));
      (useSDK as jest.Mock).mockReturnValue(labSdk);

      render(<Field />);

      await screen.findByText('MultipleEntryReferenceEditor');
      expect(editorSdk().field.getValue()).toEqual(storedValue);
    });

    it('renders an empty lab field without loading memberships', async () => {
      const labSdk = mockLabSdk();
      labSdk.field.getValue.mockReturnValue(undefined);
      (useSDK as jest.Mock).mockReturnValue(labSdk);

      render(<Field />);

      await screen.findByText('MultipleEntryReferenceEditor');
      expect(labSdk.cma.entry.getMany).not.toHaveBeenCalled();
      expect(editorSdk().field.getValue()).toBeUndefined();
    });

    it.each(['team', 'user', 'projectMember', 'contributingCohort'])(
      'passes the sdk untouched for %s',
      (entityName) => {
        const otherSdk = {
          ...mockLabSdk(),
          parameters: { instance: { entityName } },
        };
        (useSDK as jest.Mock).mockReturnValue(otherSdk);

        render(<Field />);

        expect(editorSdk()).toBe(otherSdk);
        expect(otherSdk.cma.entry.getMany).not.toHaveBeenCalled();
        expect(otherSdk.field.onValueChanged).not.toHaveBeenCalled();
      },
    );
  });

  describe('isEnded', () => {
    it.each`
      endDate         | expected
      ${undefined}    | ${false}
      ${null}         | ${false}
      ${'2026-11-30'} | ${true}
      ${'2026-12-01'} | ${true}
      ${'2026-12-02'} | ${false}
    `('returns $expected for $endDate', ({ endDate, expected }) => {
      expect(isEnded(endDate, '2026-12-01')).toBe(expected);
    });
  });

  describe('sortEndedLast', () => {
    it('keeps the original order inside each group and treats unknown ids as current', () => {
      const links = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ sys: { id } }));

      expect(
        sortEndedLast(
          links,
          { a: '2020-01-01', b: undefined, d: '2019-01-01', e: '2999-01-01' },
          '2026-12-01',
        )?.map((item) => item.sys.id),
      ).toEqual(['b', 'c', 'e', 'a', 'd']);
    });
  });
});
