import { ComponentProps } from 'react';
import { MemoryRouter, StaticRouter } from 'react-router';
import { render } from '@testing-library/react';
import { findParentWithStyle } from '@asap-hub/dom-test-utils';
import { network } from '@asap-hub/routing';

import NetworkPage from '../NetworkPage';

const mockIsEnabled = jest.fn();

jest.mock('@asap-hub/react-context', () => ({
  useFlags: () => ({ isEnabled: mockIsEnabled }),
}));

beforeEach(() => {
  mockIsEnabled.mockReturnValue(true);
  jest.spyOn(console, 'error').mockImplementation();
});

const props: ComponentProps<typeof NetworkPage> = {
  page: 'discovery-teams',

  searchQuery: '',
};
it('renders the header', () => {
  const { getByRole } = render(<NetworkPage {...props} />);
  expect(getByRole('heading')).toBeVisible();
});

it('alters the search placeholder based on the tab', () => {
  const { getByRole, rerender } = render(
    <MemoryRouter initialEntries={[network({}).discoveryTeams({}).$]}>
      <NetworkPage {...props} page="discovery-teams" />
    </MemoryRouter>,
  );
  expect(
    (getByRole('searchbox') as HTMLInputElement).placeholder,
  ).toMatchInlineSnapshot(`"Enter name, keyword, method, …"`);

  rerender(
    <MemoryRouter initialEntries={[network({}).resourceTeams({}).$]}>
      <NetworkPage {...props} page="resource-teams" />
    </MemoryRouter>,
  );
  expect(
    (getByRole('searchbox') as HTMLInputElement).placeholder,
  ).toMatchInlineSnapshot(`"Enter name, keyword, method, …"`);

  rerender(
    <MemoryRouter initialEntries={[network({}).users({}).$]}>
      <NetworkPage {...props} page="users" />
    </MemoryRouter>,
  );
  expect(
    (getByRole('searchbox') as HTMLInputElement).placeholder,
  ).toMatchInlineSnapshot(`"Enter name, keyword, institution, …"`);

  rerender(
    <MemoryRouter initialEntries={[network({}).interestGroups({}).$]}>
      <NetworkPage {...props} page="interest-groups" />
    </MemoryRouter>,
  );
  expect(
    (getByRole('searchbox') as HTMLInputElement).placeholder,
  ).toMatchInlineSnapshot(`"Enter an interest group, keyword, …"`);

  rerender(
    <MemoryRouter initialEntries={[network({}).workingGroups({}).$]}>
      <NetworkPage {...props} page="working-groups" />
    </MemoryRouter>,
  );
  expect(
    (getByRole('searchbox') as HTMLInputElement).placeholder,
  ).toMatchInlineSnapshot(`"Enter name, keyword, …"`);
});

it('shows the filter in all the tabs (discovery-teams, resource-teams, groups, working-groups and users)', () => {
  const { getByText, queryByText, rerender } = render(
    <MemoryRouter initialEntries={[network({}).discoveryTeams({}).$]}>
      <NetworkPage {...props} page="discovery-teams" />
    </MemoryRouter>,
  );
  expect(queryByText(/filters/i)).toBeInTheDocument();

  rerender(
    <MemoryRouter initialEntries={[network({}).resourceTeams({}).$]}>
      <NetworkPage {...props} page="resource-teams" />
    </MemoryRouter>,
  );
  expect(getByText(/filters/i)).toBeInTheDocument();

  rerender(
    <MemoryRouter initialEntries={[network({}).interestGroups({}).$]}>
      <NetworkPage {...props} page="interest-groups" />
    </MemoryRouter>,
  );
  expect(getByText(/filters/i)).toBeInTheDocument();

  rerender(
    <MemoryRouter initialEntries={[network({}).workingGroups({}).$]}>
      <NetworkPage {...props} page="working-groups" />
    </MemoryRouter>,
  );
  expect(getByText(/filters/i)).toBeInTheDocument();

  rerender(
    <MemoryRouter initialEntries={[network({}).users({}).$]}>
      <NetworkPage {...props} page="users" />
    </MemoryRouter>,
  );
  expect(getByText(/filters/i)).toBeInTheDocument();
});

it('highlights the current tab', () => {
  const { getByText, rerender } = render(
    <StaticRouter
      key="discovery-teams"
      location={network({}).discoveryTeams({}).$}
    >
      <NetworkPage {...props} page="discovery-teams" />
    </StaticRouter>,
  );
  expect(
    findParentWithStyle(
      getByText(/discovery teams/i, { selector: 'nav a *' }),
      'fontWeight',
    )!.fontWeight,
  ).toBe('bold');
  expect(
    findParentWithStyle(
      getByText(/people/i, { selector: 'nav a *' }),
      'fontWeight',
    )?.fontWeight,
  ).not.toBe('bold');

  rerender(
    <StaticRouter
      key="resource-teams"
      location={network({}).resourceTeams({}).$}
    >
      <NetworkPage {...props} page="resource-teams" />
    </StaticRouter>,
  );
  expect(
    findParentWithStyle(
      getByText(/resource teams/i, { selector: 'nav a *' }),
      'fontWeight',
    )!.fontWeight,
  ).toBe('bold');
  expect(
    findParentWithStyle(
      getByText(/discovery teams/i, { selector: 'nav a *' }),
      'fontWeight',
    )?.fontWeight,
  ).not.toBe('bold');

  rerender(
    <StaticRouter key="users" location={network({}).users({}).$}>
      <NetworkPage {...props} page="users" />
    </StaticRouter>,
  );
  expect(
    findParentWithStyle(
      getByText(/discovery teams/i, { selector: 'nav a *' }),
      'fontWeight',
    )?.fontWeight,
  ).not.toBe('bold');
  expect(
    findParentWithStyle(
      getByText(/people/i, { selector: 'nav a *' }),
      'fontWeight',
    )!.fontWeight,
  ).toBe('bold');
});

it('renders tab links preserving the search query', async () => {
  const { getByText } = render(
    <NetworkPage {...props} searchQuery="searchterm" />,
  );
  expect(
    new URL(
      getByText('Interest Groups', { selector: 'nav a *' }).closest('a')!.href,
    ),
  ).toMatchObject({
    pathname: expect.stringMatching(/interest-groups$/),
    searchParams: new URLSearchParams({ searchQuery: 'searchterm' }),
  });
});

it('renders a search box with the search query', () => {
  const { getByRole } = render(
    <NetworkPage {...props} searchQuery={'test123'} />,
  );
  expect((getByRole('searchbox') as HTMLInputElement).value).toEqual('test123');
});

it('does not render the search box based on props', () => {
  const { queryByRole } = render(<NetworkPage {...props} showSearch={false} />);
  expect(queryByRole('searchbox')).not.toBeInTheDocument();
});

it('throws error for invalid page type', () => {
  const spy = jest.spyOn(console, 'error').mockImplementation();

  expect(() => {
    render(
      <NetworkPage
        {...props}
        page={'invalid-page' as unknown as 'resource-teams'}
      />,
    );
  }).toThrow('Invalid page');

  spy.mockRestore();
});

it('renders page description when provided', () => {
  const { getByText } = render(
    <NetworkPage
      {...props}
      pageDescription={<p>This is a custom page description</p>}
    />,
  );
  expect(getByText('This is a custom page description')).toBeInTheDocument();
});

it('does not render page description when not provided', () => {
  const { queryByText } = render(<NetworkPage {...props} />);
  // Should not find any custom description text
  expect(queryByText(/custom page description/i)).not.toBeInTheDocument();
});

describe('Research Theme Filters', () => {
  it('renders research theme filters when researchThemes are provided', () => {
    const researchThemes = [
      { id: '1', name: 'Theme 1', types: ['Discovery' as const] },
      { id: '2', name: 'Theme 2', types: ['Discovery' as const] },
    ];
    const { getByText } = render(
      <MemoryRouter initialEntries={[network({}).discoveryTeams({}).$]}>
        <NetworkPage
          {...props}
          page="discovery-teams"
          researchThemes={researchThemes}
        />
      </MemoryRouter>,
    );
    expect(getByText('RESEARCH THEME')).toBeInTheDocument();
    expect(getByText('Theme 1')).toBeInTheDocument();
    expect(getByText('Theme 2')).toBeInTheDocument();
  });

  it('renders only the title when researchThemes are empty', () => {
    const { getByText, queryByText } = render(
      <MemoryRouter initialEntries={[network({}).discoveryTeams({}).$]}>
        <NetworkPage {...props} page="discovery-teams" researchThemes={[]} />
      </MemoryRouter>,
    );
    expect(getByText('RESEARCH THEME')).toBeInTheDocument();
    expect(queryByText('Theme 1')).not.toBeInTheDocument();
  });

  it('renders only the title when researchThemes are undefined', () => {
    const { getByText, queryByText } = render(
      <MemoryRouter initialEntries={[network({}).discoveryTeams({}).$]}>
        <NetworkPage {...props} page="discovery-teams" />
      </MemoryRouter>,
    );
    expect(getByText('RESEARCH THEME')).toBeInTheDocument();
    expect(queryByText('Theme 1')).not.toBeInTheDocument();
  });
});

describe('Resource Type Filters', () => {
  it('renders resource type filters when resourceTypes are provided', () => {
    const resourceTypes = [
      { id: '1', name: 'Type 1' },
      { id: '2', name: 'Type 2' },
    ];
    const { getByText } = render(
      <MemoryRouter initialEntries={[network({}).resourceTeams({}).$]}>
        <NetworkPage
          {...props}
          page="resource-teams"
          resourceTypes={resourceTypes}
        />
      </MemoryRouter>,
    );
    expect(getByText('RESOURCE TYPE')).toBeInTheDocument();
    expect(getByText('Type 1')).toBeInTheDocument();
    expect(getByText('Type 2')).toBeInTheDocument();
  });

  it('renders only the title when resourceTypes are empty', () => {
    const { getByText, queryByText } = render(
      <MemoryRouter initialEntries={[network({}).resourceTeams({}).$]}>
        <NetworkPage {...props} page="resource-teams" resourceTypes={[]} />
      </MemoryRouter>,
    );
    expect(getByText('RESOURCE TYPE')).toBeInTheDocument();
    expect(queryByText('Type 1')).not.toBeInTheDocument();
  });

  it('renders only the title when resourceTypes are undefined', () => {
    const { getByText, queryByText } = render(
      <MemoryRouter initialEntries={[network({}).resourceTeams({}).$]}>
        <NetworkPage {...props} page="resource-teams" />
      </MemoryRouter>,
    );
    expect(getByText('RESOURCE TYPE')).toBeInTheDocument();
    expect(queryByText('Type 1')).not.toBeInTheDocument();
  });
});

it('renders the children', () => {
  const { getByText } = render(<NetworkPage {...props}>Content</NetworkPage>);
  expect(getByText('Content')).toBeVisible();
});

it('renders the description and search inside the main content', () => {
  const { getByRole, getByText } = render(
    <NetworkPage {...props} pageDescription={<p>Tab description</p>} />,
  );
  expect(getByRole('main')).toContainElement(getByRole('searchbox'));
  expect(getByRole('main')).toContainElement(getByText('Tab description'));
});
