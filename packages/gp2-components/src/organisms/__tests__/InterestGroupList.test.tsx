import { render, screen } from '@testing-library/react';
import { InterestGroupList } from '..';

describe('InterestGroupList', () => {
  const interestGroup = {
    id: 'ig-1',
    title: 'Polygenic Risk',
    shortDescription: 'A short description.',
    active: true,
    tags: [],
    leaders: [],
  };

  it('renders a card for every interest group', () => {
    render(
      <InterestGroupList
        interestGroups={[
          interestGroup,
          { ...interestGroup, id: 'ig-2', title: 'Clinical Phenotyping' },
        ]}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Polygenic Risk' }),
    ).toHaveAttribute('href', '/interest-groups/ig-1');
    expect(
      screen.getByRole('link', { name: 'Clinical Phenotyping' }),
    ).toHaveAttribute('href', '/interest-groups/ig-2');
  });

  it('renders nothing for an empty list', () => {
    render(<InterestGroupList interestGroups={[]} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
