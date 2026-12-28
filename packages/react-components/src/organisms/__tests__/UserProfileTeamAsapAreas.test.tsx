import { render, screen } from '@testing-library/react';
import { about } from '@asap-hub/routing';

import UserProfileTeamAsapAreas from '../UserProfileTeamAsapAreas';

const areaHref = (id: string) =>
  `${about({}).whosInvolved({}).$}?area=${id}#asap-areas`;

const dataScience = {
  id: 'area-1',
  name: 'Data Science',
  objective: 'Builds the data platform.',
};
const grants = {
  id: 'area-2',
  name: 'Grants',
  objective: 'Runs the grant cycle.',
};
const outreach = { id: 'area-3', name: 'Outreach', objective: '' };

it('describes a single area and links to it', () => {
  render(<UserProfileTeamAsapAreas firstName="Jane" areas={[dataScience]} />);

  expect(
    screen.getByText('Jane works in Data Science, an area within Team ASAP'),
  ).toBeVisible();
  expect(screen.getByText('Builds the data platform.')).toBeVisible();
  expect(screen.getByRole('link', { name: /View area/ })).toHaveAttribute(
    'href',
    areaHref('area-1'),
  );
});

it('lists several areas with a link to each', () => {
  render(
    <UserProfileTeamAsapAreas
      firstName="Jane"
      areas={[dataScience, grants, outreach]}
    />,
  );

  expect(
    screen.getByText(
      'Jane works in Data Science, Grants and Outreach, areas within Team ASAP',
    ),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: /Grants/ })).toHaveAttribute(
    'href',
    areaHref('area-2'),
  );
  expect(screen.getByRole('link', { name: /Outreach/ })).toHaveAttribute(
    'href',
    areaHref('area-3'),
  );
});

it('only shows the objectives that are set', () => {
  const { container } = render(
    <UserProfileTeamAsapAreas firstName="Jane" areas={[grants, outreach]} />,
  );

  expect(screen.getByText('Runs the grant cycle.')).toBeVisible();
  expect(container.querySelectorAll('p')).toHaveLength(2);
});
