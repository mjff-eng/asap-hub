import { ComponentProps } from 'react';
import { createListResearchOutputResponse } from '@asap-hub/fixtures';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MemoryRouter,
  Route,
  Routes,
  StaticRouter,
  useLocation,
} from 'react-router';

import ProjectOutputList from '../ProjectOutputList';

const props: Omit<ComponentProps<typeof ProjectOutputList>, 'children'> = {
  researchOutputs: createListResearchOutputResponse(2).items.map((item) => ({
    ...item,
    source: 'team' as const,
  })),
  listViewHref: '/list',
  cardViewHref: '/card',
  numberOfItems: 2,
  numberOfPages: 1,
  currentPageIndex: 0,
  renderPageHref: (index) => `#${index}`,
};

it('renders multiple outputs in card view', () => {
  const { queryAllByRole, getByRole } = render(
    <StaticRouter location="/">
      <ProjectOutputList {...props} isListView={false} />
    </StaticRouter>,
  );
  expect(getByRole('button').closest('span')).toHaveTextContent(/card/i);
  expect(
    queryAllByRole('heading').map(({ textContent }) => textContent),
  ).toEqual(['Output 1', 'Output 2']);
});

it('renders multiple outputs in list view', () => {
  const { queryAllByRole, getByRole } = render(
    <StaticRouter location="/">
      <ProjectOutputList {...props} isListView />
    </StaticRouter>,
  );
  expect(getByRole('button').closest('span')).toHaveTextContent(/list/i);
  expect(
    queryAllByRole('heading').map(({ textContent }) => textContent),
  ).toEqual(['Output 1', 'Output 2']);
});

it.each`
  view      | isListView
  ${'card'} | ${false}
  ${'list'} | ${true}
`(
  'passes the project the list belongs to when an output is opened from the $view view',
  async ({ isListView }) => {
    const originProject = {
      id: 'project-id',
      title: 'Project',
      projectType: 'Discovery Project' as const,
      teamId: 'team-id',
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
              <ProjectOutputList
                {...props}
                isListView={isListView}
                linkState={{ originProject }}
              />
            }
          />
          <Route path="*" element={<LocationState />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Output 1' }));

    expect(
      JSON.parse(screen.getByTestId('state').textContent ?? 'null'),
    ).toEqual({ originProject });
  },
);
