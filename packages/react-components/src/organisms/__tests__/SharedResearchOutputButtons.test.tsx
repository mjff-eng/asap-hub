import { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

import SharedResearchOutputButtons from '../SharedResearchOutputButtons';

const defaultActions = {
  showEdit: false,
  showDuplicate: false,
  showRequestReview: false,
  showAddVersion: false,
  showImportManuscriptVersion: false,
  showSwitchToDraft: false,
  showPublish: false,
};
const props: ComponentProps<typeof SharedResearchOutputButtons> = {
  id: 'ro1',
  displayReviewModal: false,
  setDisplayReviewModal: jest.fn(),
  displayPublishModal: false,
  setDisplayPublishModal: jest.fn(),
  isInReview: false,
  duplicateLink: 'duplicateLink',
  checkForNewerManuscriptVersion: jest.fn(),
  actions: {
    ...defaultActions,
  },
};

it.each`
  title                          | action                           | role        | name
  ${'Edit'}                      | ${'showEdit'}                    | ${'link'}   | ${/edit/i}
  ${'Duplicate'}                 | ${'showDuplicate'}               | ${'link'}   | ${/duplicate/i}
  ${'Ready for PM Review'}       | ${'showRequestReview'}           | ${'button'} | ${/ready for pm review/i}
  ${'Import Manuscript Version'} | ${'showImportManuscriptVersion'} | ${'button'} | ${/import manuscript version/i}
  ${'Add Version'}               | ${'showAddVersion'}              | ${'link'}   | ${/add version/i}
  ${'Switch to Draft'}           | ${'showSwitchToDraft'}           | ${'button'} | ${/switch to draft/i}
  ${'Publish'}                   | ${'showPublish'}                 | ${'button'} | ${/publish/i}
`('renders $title when $action is true', ({ action, role, name }) => {
  const { getByRole, queryByRole, rerender } = render(
    <SharedResearchOutputButtons
      {...props}
      actions={{ ...defaultActions, [action]: false }}
    />,
  );

  expect(queryByRole(role, { name })).not.toBeInTheDocument();

  rerender(
    <SharedResearchOutputButtons
      {...props}
      actions={{ ...defaultActions, [action]: true }}
    />,
  );

  expect(getByRole(role, { name })).toBeInTheDocument();
});

it('renders "Ready for PM Review" for non-project outputs', () => {
  const { getByRole } = render(
    <SharedResearchOutputButtons
      {...props}
      actions={{ ...defaultActions, showRequestReview: true }}
    />,
  );

  expect(
    getByRole('button', { name: /ready for pm review/i }),
  ).toBeInTheDocument();
});

it('renders "Ready for Review" without mentioning PM for project outputs', () => {
  const { getByRole, queryByRole } = render(
    <SharedResearchOutputButtons
      {...props}
      isProjectOutput
      actions={{ ...defaultActions, showRequestReview: true }}
    />,
  );

  expect(
    getByRole('button', { name: /ready for review/i }),
  ).toBeInTheDocument();
  expect(
    queryByRole('button', { name: /ready for pm review/i }),
  ).not.toBeInTheDocument();
});

it('renders nothing when no actions are available', () => {
  const { container } = render(
    <SharedResearchOutputButtons {...props} actions={{ ...defaultActions }} />,
  );

  expect(container.firstChild).toBeNull();
});

it('passes the project the user came from on to the edit page', async () => {
  const originProject = {
    id: 'project-id',
    title: 'Project',
    projectType: 'Discovery Project' as const,
  };
  const LocationState = () => (
    <div data-testid="state">{JSON.stringify(useLocation().state)}</div>
  );
  render(
    <MemoryRouter>
      <Routes>
        <Route
          path="/"
          element={
            <SharedResearchOutputButtons
              {...props}
              actions={{ ...defaultActions, showEdit: true }}
              originProject={originProject}
            />
          }
        />
        <Route path="*" element={<LocationState />} />
      </Routes>
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByRole('link', { name: /edit/i }));

  expect(JSON.parse(screen.getByTestId('state').textContent ?? 'null')).toEqual(
    { originProject },
  );
});
