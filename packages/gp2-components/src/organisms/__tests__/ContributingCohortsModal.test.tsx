import {
  mockNavigateWarningsInConsole,
  mockScrollIntoView,
} from '@asap-hub/dom-test-utils';
import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { gp2 as gp2Model } from '@asap-hub/model';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { StaticRouter } from 'react-router';
import ContributingCohortsModal from '../ContributingCohortsModal';

describe('ContributingCohortsModal', () => {
  type ContributingCohortsModalProps = ComponentProps<
    typeof ContributingCohortsModal
  >;

  const getSaveButton = () => screen.getByRole('button', { name: 'Save' });

  const getAddButton = () =>
    screen.getByRole('button', {
      name: /add another study/i,
    });

  const defaultProps: ContributingCohortsModalProps = {
    ...gp2Fixtures.createUserResponse(),
    backHref: '',
    onSave: jest.fn(),
    cohortOptions: [],
  };

  const renderContributingCohorts = (
    overrides: Partial<ContributingCohortsModalProps> = {},
  ) =>
    render(
      <StaticRouter location="/">
        <ContributingCohortsModal {...defaultProps} {...overrides} />
      </StaticRouter>,
    );

  let consoleWarnSpy: jest.SpyInstance;
  const scrollIntoView = mockScrollIntoView();

  beforeEach(() => {
    jest.resetAllMocks();
    consoleWarnSpy = mockNavigateWarningsInConsole();
  });

  afterEach(() => {
    consoleWarnSpy.mockRestore();
  });

  it('renders a dialog with the right title', () => {
    renderContributingCohorts();
    expect(screen.getByRole('dialog')).toContainElement(
      screen.getByRole('heading', { name: 'Contributing Cohort Studies' }),
    );
  });

  it('renders name and role', () => {
    renderContributingCohorts();
    expect(
      screen.getByRole('combobox', { name: /Name \(required\)/i }),
    ).toBeVisible();
    expect(
      screen.getByRole('combobox', { name: /Role \(required\)/i }),
    ).toBeVisible();
  });

  it('can add an extra cohort', async () => {
    renderContributingCohorts();
    expect(
      screen.getByRole('heading', { name: /#1 Cohort Study/i }),
    ).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: /#2 Cohort Study/i }),
    ).not.toBeInTheDocument();
    const addButton = getAddButton();
    await userEvent.click(addButton);
    expect(
      screen.getByRole('heading', { name: /#2 Cohort Study/i }),
    ).toBeVisible();
  });

  it('scrolls to an added cohort', async () => {
    renderContributingCohorts();
    await userEvent.click(getAddButton());
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toContainElement(
      screen.getByRole('heading', { name: /#2 Cohort Study/i }),
    );
  });

  it('there can be 9 cohorts', () => {
    const contributingCohorts = Array.from({ length: 9 }).map((_, i) => ({
      ...defaultProps.contributingCohorts[0]!,
      contributingCohortId: `${i}`,
    }));
    renderContributingCohorts({
      contributingCohorts,
    });
    expect(
      screen.queryByRole('button', {
        name: /add another study/i,
      }),
    ).toBeVisible();
  });

  it('there can be only 10 cohorts', () => {
    const contributingCohorts = Array.from({ length: 10 }).map((_, i) => ({
      ...defaultProps.contributingCohorts[0]!,
      contributingCohortId: `${i}`,
    }));
    renderContributingCohorts({
      contributingCohorts,
    });
    expect(
      screen.queryByRole('button', {
        name: /add another study/i,
      }),
    ).not.toBeInTheDocument();
  });

  it('can remove an cohort', async () => {
    const contributingCohorts = Array.from({ length: 2 }).map((_, i) => ({
      ...defaultProps.contributingCohorts[0]!,
      contributingCohortId: `${i}`,
    }));
    renderContributingCohorts({ contributingCohorts });
    expect(
      screen.getByRole('heading', { name: /#1 Cohort Study/i }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { name: /#2 Cohort Study/i }),
    ).toBeVisible();

    const removeButton = within(
      screen
        .getByRole('heading', {
          name: /#2 Cohort Study/i,
        })
        .closest('section') as HTMLElement,
    ).getByRole('button', {
      name: /delete/i,
    });

    await userEvent.click(removeButton);
    expect(
      screen.queryByRole('heading', { name: /#2 Cohort Study/i }),
    ).not.toBeInTheDocument();
  });

  it('removing the last', async () => {
    const contributingCohorts = [
      {
        ...defaultProps.contributingCohorts[0]!,
      },
    ];
    const onSave = jest.fn();
    renderContributingCohorts({ contributingCohorts, onSave });
    expect(
      screen.getByRole('heading', { name: /#1 Cohort Study/i }),
    ).toBeVisible();

    const removeButton = screen.getByRole('button', {
      name: /delete/i,
    });

    await userEvent.click(removeButton);

    expect(
      screen.queryByRole('heading', { name: /#1 Cohort Study/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: /add another study/i,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /add cohort study/i,
      }),
    ).toBeVisible();
  });

  it('allows the name to be edited', async () => {
    const promise = Promise.resolve();
    const contributingCohortId = '11';
    const role = 'Investigator';
    const onSave = jest.fn(() => promise);
    renderContributingCohorts({
      cohortOptions: [
        { id: '7', name: 'S3' },
        { id: '11', name: 'DIGPD' },
      ],
      contributingCohorts: [
        {
          contributingCohortId,
          name: 'DIGPD',
          role,
        },
      ],
      onSave,
    });
    const name = 'S3';
    const input = screen.getByRole('combobox', { name: /Name/i });
    await userEvent.click(input);
    await userEvent.click(screen.getByText(name));
    expect(screen.getByText(/S3/i)).toBeVisible();

    await userEvent.click(getSaveButton());
    expect(onSave).toHaveBeenCalledWith({
      contributingCohorts: [{ contributingCohortId: '7', role }],
    });
    await act(async () => {
      await promise;
    });
  });

  it.each(gp2Model.userContributingCohortRole)(
    'allows the role to be edited %s',
    async (updatedRole) => {
      const promise = Promise.resolve();
      const contributingCohortId = '11';
      const role: gp2Model.UserContributingCohortRole =
        updatedRole === 'Investigator' ? 'Lead Investigator' : 'Investigator';

      const onSave = jest.fn(() => promise);
      renderContributingCohorts({
        cohortOptions: [
          { id: '7', name: 'S3' },
          { id: '11', name: 'DIGPD' },
        ],
        contributingCohorts: [
          {
            contributingCohortId,
            name: 'DIGPD',
            role,
          },
        ],
        onSave,
      });
      const input = screen.getByRole('combobox', { name: /Role/i });
      await userEvent.click(input);
      await userEvent.click(screen.getByText(updatedRole));
      expect(screen.getByText(updatedRole)).toBeVisible();
      await userEvent.click(getSaveButton());
      expect(onSave).toHaveBeenCalledWith({
        contributingCohorts: [{ contributingCohortId, role: updatedRole }],
      });
      await act(async () => {
        await promise;
      });
    },
  );

  it('shows the validation messages for required fields', async () => {
    const onSave = jest.fn();
    renderContributingCohorts({
      cohortOptions: [
        { id: '7', name: 'S3' },
        { id: '11', name: 'DIGPD' },
      ],
      contributingCohorts: [],
      onSave,
    });
    await userEvent.click(getSaveButton());
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Please add the cohort name')).toBeVisible();
    expect(screen.getByText('Please add the role')).toBeVisible();
  });
});
