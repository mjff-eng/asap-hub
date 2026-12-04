import { ComponentProps } from 'react';
import { MemoryRouter, StaticRouter } from 'react-router';
import { render } from '@testing-library/react';
import { findParentWithStyle } from '@asap-hub/dom-test-utils';
import { projects } from '@asap-hub/routing';

import ProjectsPageHeader from '../ProjectsPageHeader';
import {
  DiscoveryProjectIcon,
  ResourceProjectIcon,
  TraineeProjectIcon,
} from '../../icons';

const props: ComponentProps<typeof ProjectsPageHeader> = {
  page: 'Discovery',
};

it('renders the header', () => {
  const { getByRole } = render(<ProjectsPageHeader {...props} />);
  expect(getByRole('heading')).toBeVisible();
  expect(getByRole('heading').textContent).toEqual('Projects');
});

it('renders the main description', () => {
  const { getByText } = render(<ProjectsPageHeader {...props} />);
  expect(
    getByText(
      /Projects are targeted efforts that translate recommendations into action/i,
    ),
  ).toBeVisible();
});

describe('tab navigation', () => {
  it('renders all three project type tabs', () => {
    const { getByText } = render(
      <MemoryRouter>
        <ProjectsPageHeader {...props} />
      </MemoryRouter>,
    );
    expect(
      getByText('Discovery Projects', { selector: 'nav a *' }),
    ).toBeVisible();
    expect(
      getByText('Resource Projects', { selector: 'nav a *' }),
    ).toBeVisible();
    expect(
      getByText('Trainee Projects', { selector: 'nav a *' }),
    ).toBeVisible();
  });

  it.each([
    {
      page: 'Discovery' as const,
      location: projects({}).discoveryProjects({}).$,
      activeTab: /Discovery Projects/i,
      inactiveTab: /Resource Projects/i,
    },
    {
      page: 'Resource' as const,
      location: projects({}).resourceProjects({}).$,
      activeTab: /Resource Projects/i,
      inactiveTab: /Discovery Projects/i,
    },
    {
      page: 'Trainee' as const,
      location: projects({}).traineeProjects({}).$,
      activeTab: /Trainee Projects/i,
      inactiveTab: /Discovery Projects/i,
    },
  ])(
    'highlights the current tab - $page',
    ({ page, location, activeTab, inactiveTab }) => {
      const { getByText } = render(
        <StaticRouter location={location}>
          <ProjectsPageHeader {...props} page={page} />
        </StaticRouter>,
      );
      expect(
        findParentWithStyle(
          getByText(activeTab, { selector: 'nav a *' }),
          'fontWeight',
        )!.fontWeight,
      ).toBe('bold');
      expect(
        findParentWithStyle(
          getByText(inactiveTab, { selector: 'nav a *' }),
          'fontWeight',
        )?.fontWeight,
      ).not.toBe('bold');
    },
  );
});

describe('Tab Icons Default Colors', () => {
  it('renders DiscoveryProjectIcon with default color', () => {
    const { container } = render(<DiscoveryProjectIcon />);
    const paths = container.querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('fill', '#4D646B');
  });

  it('renders ResourceProjectIcon with default color', () => {
    const { container } = render(<ResourceProjectIcon />);
    const paths = container.querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('fill', '#4D646B');
  });

  it('renders TraineeProjectIcon with default color', () => {
    const { container } = render(<TraineeProjectIcon />);
    const paths = container.querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('fill', '#4D646B');
  });
});
