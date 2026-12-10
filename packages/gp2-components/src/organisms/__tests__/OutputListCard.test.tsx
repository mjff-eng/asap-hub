import { gp2 } from '@asap-hub/fixtures';
import { getPlaceholderAvatarUrl } from '@asap-hub/react-components';
import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { OutputListCard } from '..';

describe('OutputListCard', () => {
  const props: ComponentProps<typeof OutputListCard> = {
    ...gp2.createOutputResponse(),
    id: 'output-1',
    title: 'Output Title',
    authors: [],
    projects: undefined,
    workingGroups: undefined,
    tags: [],
    documentType: 'Article',
    type: undefined,
    subtype: undefined,
    link: undefined,
    created: '2020-09-07T12:00:00Z',
    addedDate: '2020-10-08T12:00:00Z',
    lastUpdatedPartial: '2020-11-09T12:00:00Z',
  };
  const renderCard = (
    overrides: Partial<ComponentProps<typeof OutputListCard>> = {},
  ) => render(<OutputListCard {...props} {...overrides} />);
  const owners = (prefix: string, count: number) =>
    Array.from({ length: count }, (_, index) => ({
      id: `${prefix}-${index + 1}`,
      title: `${prefix} name ${index + 1}`,
    }));
  const authors = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      ...gp2.createUserResponse(),
      id: `user-${index + 1}`,
      displayName: `Author ${index + 1}`,
    }));

  describe('title', () => {
    it('links the title to the output page', () => {
      renderCard();

      expect(
        screen.getByRole('heading', { level: 3, name: 'Output Title' }),
      ).toBeVisible();
      expect(
        screen.getByRole('link', { name: 'Output Title' }),
      ).toHaveAttribute('href', '/outputs/output-1');
    });
  });

  describe('pills', () => {
    it('labels the card as an Output with its document type, type and subtype', () => {
      renderCard({
        documentType: 'Article',
        type: 'Research',
        subtype: 'Published',
      });

      ['Output', 'Article', 'Research', 'Published'].forEach((pill) =>
        expect(screen.getByText(pill)).toBeVisible(),
      );
    });

    it('leaves out the type and subtype when the output has none', () => {
      renderCard({ documentType: 'Dataset' });

      expect(screen.getByText('Output')).toBeVisible();
      expect(screen.getByText('Dataset')).toBeVisible();
      expect(screen.queryByText('Research')).not.toBeInTheDocument();
      expect(screen.queryByText('Published')).not.toBeInTheDocument();
    });
  });

  describe('Access Output', () => {
    it('opens the output link in a new tab', () => {
      renderCard({ link: 'https://example.com/output' });

      const link = screen.getByRole('link', { name: 'Access Output' });
      expect(link).toHaveAttribute('href', 'https://example.com/output');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('is not shown without a link', () => {
      renderCard({ link: undefined });

      expect(
        screen.queryByRole('link', { name: 'Access Output' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('authors', () => {
    it('links each internal author to their user page', () => {
      renderCard({ authors: authors(2) });

      expect(screen.getByTitle('People')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Author 1' })).toHaveAttribute(
        'href',
        '/users/user-1',
      );
      expect(screen.getByRole('link', { name: 'Author 2' })).toHaveAttribute(
        'href',
        '/users/user-2',
      );
    });

    it('shows an external author as plain text with the placeholder avatar', () => {
      renderCard({ authors: [gp2.createExternalUserResponse()] });

      expect(screen.getByText('Tony Stark')).toBeVisible();
      expect(
        screen.queryByRole('link', { name: 'Tony Stark' }),
      ).not.toBeInTheDocument();
      expect(screen.getAllByRole('link')).toHaveLength(1);
      expect(
        getComputedStyle(screen.getByRole('img')).backgroundImage,
      ).toContain(getPlaceholderAvatarUrl());
    });

    it('links the avatar of an internal author to their user page', () => {
      renderCard({ authors: authors(1) });

      expect(
        screen.getByRole('img', { name: /^Profile picture of/ }).closest('a'),
      ).toHaveAttribute('href', '/users/user-1');
    });

    it('marks an alumni author with the alumni badge', () => {
      renderCard({
        authors: authors(1).map((author) => ({
          ...author,
          alumniSinceDate: '2020-01-01T00:00:00Z',
        })),
      });

      expect(screen.getByTitle('Alumni Member')).toBeInTheDocument();
    });

    it('shows no alumni badge for an author who is not an alumnus', () => {
      renderCard({ authors: authors(1) });

      expect(screen.queryByTitle('Alumni Member')).not.toBeInTheDocument();
    });

    it('shows the first three authors and counts the rest', () => {
      renderCard({ authors: authors(5) });

      expect(screen.getByText('Author 3')).toBeVisible();
      expect(screen.queryByText('Author 4')).not.toBeInTheDocument();
      expect(screen.getByText('+2')).toBeVisible();
    });

    it('is hidden when the output has no authors', () => {
      renderCard({ authors: [] });

      expect(screen.queryByTitle('People')).not.toBeInTheDocument();
    });
  });

  describe('projects', () => {
    it('links the project to its page', () => {
      renderCard({ projects: owners('project', 1) });

      expect(screen.getByTitle('Projects')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'project name 1' }),
      ).toHaveAttribute('href', '/projects/project-1');
    });

    it('shows the first project and counts the rest', () => {
      renderCard({ projects: owners('project', 3) });

      expect(screen.getByText('project name 1')).toBeVisible();
      expect(screen.queryByText('project name 2')).not.toBeInTheDocument();
      expect(screen.getByText('+2')).toBeVisible();
    });

    it('is hidden when the output has no projects', () => {
      renderCard({ projects: [] });

      expect(screen.queryByTitle('Projects')).not.toBeInTheDocument();
    });
  });

  describe('working groups', () => {
    it('links each working group to its page', () => {
      renderCard({ workingGroups: owners('wg', 2) });

      expect(screen.getByTitle('Working Groups')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'wg name 1' })).toHaveAttribute(
        'href',
        '/working-groups/wg-1',
      );
      expect(screen.getByRole('link', { name: 'wg name 2' })).toHaveAttribute(
        'href',
        '/working-groups/wg-2',
      );
    });

    it('shows the first three working groups and counts the rest', () => {
      renderCard({ workingGroups: owners('wg', 5) });

      expect(screen.getByText('wg name 3')).toBeVisible();
      expect(screen.queryByText('wg name 4')).not.toBeInTheDocument();
      expect(screen.getByText('+2')).toBeVisible();
    });

    it('is hidden when the output has no working groups', () => {
      renderCard({ workingGroups: undefined });

      expect(screen.queryByTitle('Working Groups')).not.toBeInTheDocument();
    });
  });

  describe('interest groups', () => {
    it('links each interest group to its page', () => {
      renderCard({ interestGroups: owners('ig', 2) });

      expect(screen.getByTitle('Interest Group')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'ig name 1' })).toHaveAttribute(
        'href',
        '/interest-groups/ig-1',
      );
      expect(screen.getByRole('link', { name: 'ig name 2' })).toHaveAttribute(
        'href',
        '/interest-groups/ig-2',
      );
    });

    it('shows the first three interest groups and counts the rest', () => {
      renderCard({ interestGroups: owners('ig', 5) });

      expect(screen.getByText('ig name 3')).toBeVisible();
      expect(screen.queryByText('ig name 4')).not.toBeInTheDocument();
      expect(screen.getByText('+2')).toBeVisible();
    });

    it('is hidden when the output has no interest groups', () => {
      renderCard({ interestGroups: undefined });

      expect(screen.queryByTitle('Interest Group')).not.toBeInTheDocument();
    });
  });

  describe('associations', () => {
    it('renders no row and no empty container when there are no authors, projects, working groups or interest groups', () => {
      const { container } = renderCard({
        authors: [],
        projects: [],
        workingGroups: [],
        interestGroups: [],
      });

      ['People', 'Projects', 'Working Groups', 'Interest Group'].forEach(
        (icon) => expect(screen.queryByTitle(icon)).not.toBeInTheDocument(),
      );
      expect(container.querySelector('div:empty')).toBeNull();
    });
  });

  describe('tags', () => {
    const tags = ['One', 'Two', 'Three', 'Four', 'Five'].map((name) => ({
      id: name,
      name,
    }));

    it('shows the first three tags and counts the rest', () => {
      renderCard({ tags });

      expect(screen.getByText('One')).toBeVisible();
      expect(screen.getByText('Three')).toBeVisible();
      expect(screen.queryByText('Four')).not.toBeInTheDocument();
      expect(screen.queryByText('Five')).not.toBeInTheDocument();
      expect(screen.getByText('+2')).toBeVisible();
    });

    it('does not count tags when all of them are shown', () => {
      renderCard({ tags: tags.slice(0, 3) });

      expect(screen.getByText('Three')).toBeVisible();
      expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument();
    });

    it('shows tags as plain text, not links', () => {
      renderCard({ tags });

      expect(screen.getByText('One').closest('a')).toBeNull();
    });

    it('shows no tag list without tags', () => {
      renderCard({ tags: [] });

      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
  });

  describe('divider', () => {
    it('is shown even without associations or tags', () => {
      renderCard({ authors: [], tags: [] });

      expect(screen.getByRole('separator')).toBeVisible();
    });
  });

  describe('dates', () => {
    it('shows when the output was added and last updated', () => {
      renderCard();

      expect(screen.getByText('Date added: 8th October 2020')).toBeVisible();
      expect(screen.getByText('Last updated: 9th November 2020')).toBeVisible();
    });

    it('falls back to the creation date when the output has no added date', () => {
      renderCard({ addedDate: '' });

      expect(screen.getByText('Date added: 7th September 2020')).toBeVisible();
    });
  });
});
