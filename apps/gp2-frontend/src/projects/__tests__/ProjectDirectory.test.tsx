import { gp2 as gp2Fixtures } from '@asap-hub/fixtures';
import { createTestQueryClient } from '@asap-hub/frontend-utils';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Auth0Provider, WhenReady } from '../../auth/test-utils';
import { useSearch } from '../../hooks/search';
import {
  createProjectAlgoliaRecord,
  createProjectListAlgoliaResponse,
} from '../../__fixtures__/algolia';
import { getProjects } from '../api';
import ProjectDirectory from '../ProjectDirectory';

jest.mock('../api');
jest.mock('../../hooks/search');

const mockUseSearch = useSearch as jest.MockedFunction<typeof useSearch>;
const mockGetProjects = getProjects as jest.MockedFunction<typeof getProjects>;

const mockToggleFilter = jest.fn();

const renderProjectsList = async () => {
  const queryClient = createTestQueryClient();
  const tree = () => (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback="loading">
        <Auth0Provider user={{}}>
          <WhenReady>
            <MemoryRouter initialEntries={[gp2Routing.projects({}).$]}>
              <Routes>
                <Route
                  path={gp2Routing.projects.template}
                  element={<ProjectDirectory />}
                />
              </Routes>
            </MemoryRouter>
          </WhenReady>
        </Auth0Provider>
      </Suspense>
    </QueryClientProvider>
  );
  const { rerender } = render(tree());
  await waitFor(
    () => expect(screen.queryByText(/loading/i)).not.toBeInTheDocument(),
    { timeout: 30_000 },
  );
  return { rerender: () => rerender(tree()) };
};

const mockSearchQuery = (searchQuery: string) =>
  mockUseSearch.mockImplementation(() => ({
    changeLocation: jest.fn(),
    filters: {},
    updateFilters: jest.fn(),
    toggleFilter: mockToggleFilter,
    searchQuery,
    debouncedSearchQuery: searchQuery,
    setSearchQuery: jest.fn(),
    tags: [],
    setTags: jest.fn(),
  }));

beforeEach(() => {
  jest.resetAllMocks();
  mockSearchQuery('');
});

it('renders the Title', async () => {
  mockGetProjects.mockResolvedValueOnce(createProjectListAlgoliaResponse(1));
  await renderProjectsList();
  expect(
    screen.getByRole('heading', { name: 'Project Title' }),
  ).toBeInTheDocument();
});

it('renders a list of working groups', async () => {
  const firstProject = gp2Fixtures.createProjectResponse({
    id: '42',
    title: 'Project 42',
  });
  const secondProject = gp2Fixtures.createProjectResponse({
    id: '11',
    title: 'Project 11',
  });
  mockGetProjects.mockResolvedValue(
    createProjectListAlgoliaResponse(2, {
      hits: [
        createProjectAlgoliaRecord(
          gp2Fixtures.createProjectResponse(firstProject),
        ),
        createProjectAlgoliaRecord(
          gp2Fixtures.createProjectResponse(secondProject),
        ),
      ],
    }),
  );
  await renderProjectsList();
  expect(
    screen.getByRole('heading', { name: 'Project 42' }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Project 11' }),
  ).toBeInTheDocument();
});

it('handles filter switching', async () => {
  mockGetProjects.mockResolvedValueOnce(createProjectListAlgoliaResponse(1));

  await renderProjectsList();
  await userEvent.click(screen.getByLabelText('Opportunities Available'));

  expect(mockToggleFilter).toHaveBeenLastCalledWith(
    'Opportunities Available',
    'type',
  );
  await userEvent.click(screen.getByLabelText('Active'));
  expect(mockToggleFilter).toHaveBeenLastCalledWith('Active', 'status');
});

it('keeps the search bar when a search matches no projects', async () => {
  mockSearchQuery('no match');
  mockGetProjects.mockImplementation(async (_client, { searchQuery }) =>
    createProjectListAlgoliaResponse(searchQuery ? 0 : 1),
  );
  await renderProjectsList();

  expect(screen.getByRole('searchbox')).toHaveValue('no match');
  expect(
    screen.getByRole('heading', { name: /no projects available/i }),
  ).toBeVisible();
});

it('keeps the search bar on screen while a new search loads', async () => {
  mockGetProjects.mockImplementation((_client, { searchQuery }) =>
    searchQuery
      ? new Promise(jest.fn())
      : Promise.resolve(createProjectListAlgoliaResponse(1)),
  );
  const { rerender } = await renderProjectsList();

  mockSearchQuery('new search');
  rerender();

  expect(screen.getByRole('searchbox')).toHaveValue('new search');
  expect(screen.queryByText('loading')).not.toBeInTheDocument();
});

describe('after a search fails', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation();
  });

  const failSearch = (failing: string) =>
    mockGetProjects.mockImplementation(async (_client, { searchQuery }) => {
      if (searchQuery === failing) {
        throw new Error('Could not search');
      }
      return createProjectListAlgoliaResponse(1);
    });

  it('runs a new search', async () => {
    failSearch('risk');
    const { rerender } = await renderProjectsList();
    mockSearchQuery('risk');
    rerender();
    expect(await screen.findByText(/Something went wrong/)).toBeVisible();

    mockSearchQuery('risky');
    rerender();

    expect(
      await screen.findByRole('heading', { name: 'Project Title' }),
    ).toBeVisible();
    expect(screen.queryByText(/Something went wrong/)).not.toBeInTheDocument();
  });

  it('runs the same search again', async () => {
    failSearch('risk');
    const { rerender } = await renderProjectsList();
    mockSearchQuery('risk');
    rerender();
    expect(await screen.findByText(/Something went wrong/)).toBeVisible();

    mockGetProjects.mockResolvedValue(createProjectListAlgoliaResponse(1));
    mockSearchQuery('ris');
    rerender();
    mockSearchQuery('risk');
    rerender();

    expect(
      await screen.findByRole('heading', { name: 'Project Title' }),
    ).toBeVisible();
    expect(screen.queryByText(/Something went wrong/)).not.toBeInTheDocument();
  });
});
