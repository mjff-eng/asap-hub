import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { InterestGroupCard } from '..';

describe('InterestGroupCard', () => {
  const props: ComponentProps<typeof InterestGroupCard> = {
    id: 'ig-1',
    title: 'Monogenic Parkinson’s Disease',
    shortDescription: 'A short description of the interest group.',
    active: true,
    tags: [],
    leaders: [],
  };
  const leader = {
    id: 'user-1',
    displayName: 'Jane Doe',
    firstName: 'Jane',
    lastName: 'Doe',
  };

  describe('status', () => {
    it('shows an Active pill for an active group', () => {
      render(<InterestGroupCard {...props} active />);

      expect(screen.getByText('Active')).toBeVisible();
      expect(screen.queryByText('Inactive')).not.toBeInTheDocument();
    });

    it('shows an Inactive pill for an inactive group', () => {
      render(<InterestGroupCard {...props} active={false} />);

      expect(screen.getByText('Inactive')).toBeVisible();
      expect(screen.queryByText('Active')).not.toBeInTheDocument();
    });

    it('labels the card as an Interest Group', () => {
      render(<InterestGroupCard {...props} />);

      expect(screen.getByText('Interest Group')).toBeVisible();
    });
  });

  it('links the title to the interest group page', () => {
    render(<InterestGroupCard {...props} />);

    expect(
      screen.getByRole('heading', { level: 3, name: props.title }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: props.title })).toHaveAttribute(
      'href',
      '/interest-groups/ig-1',
    );
  });

  describe('leaders', () => {
    it('links each active leader to their user page, separated by commas', () => {
      render(
        <InterestGroupCard
          {...props}
          leaders={[
            leader,
            { ...leader, id: 'user-2', displayName: 'John Smith' },
          ]}
        />,
      );

      expect(screen.getByText('Led by')).toBeVisible();
      expect(screen.getByRole('link', { name: 'Jane Doe,' })).toHaveAttribute(
        'href',
        '/users/user-1',
      );
      expect(screen.getByRole('link', { name: 'John Smith' })).toHaveAttribute(
        'href',
        '/users/user-2',
      );
    });

    it('does not show a leader who is no longer active', () => {
      render(
        <InterestGroupCard
          {...props}
          leaders={[
            leader,
            {
              ...leader,
              id: 'user-2',
              displayName: 'John Smith',
              inactiveSinceDate: '2026-01-01T00:00:00.000Z',
            },
          ]}
        />,
      );

      expect(screen.getByText('Jane Doe')).toBeVisible();
      expect(screen.queryByText('John Smith')).not.toBeInTheDocument();
    });

    it('hides the Led by line when every leader is inactive', () => {
      render(
        <InterestGroupCard
          {...props}
          leaders={[
            { ...leader, inactiveSinceDate: '2026-01-01T00:00:00.000Z' },
          ]}
        />,
      );

      expect(screen.queryByText('Led by')).not.toBeInTheDocument();
    });

    it('hides the Led by line when there are no leaders', () => {
      render(<InterestGroupCard {...props} leaders={[]} />);

      expect(screen.queryByText('Led by')).not.toBeInTheDocument();
    });
  });

  describe('Access drive', () => {
    it('opens the drive in a new tab', () => {
      render(
        <InterestGroupCard {...props} googleDrive="https://drive.google.com" />,
      );

      const link = screen.getByRole('link', { name: /Access drive/ });
      expect(link).toHaveAttribute('href', 'https://drive.google.com');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('is not shown without a drive', () => {
      render(<InterestGroupCard {...props} />);

      expect(
        screen.queryByRole('link', { name: /Access drive/ }),
      ).not.toBeInTheDocument();
    });
  });

  describe('tags', () => {
    const tags = ['One', 'Two', 'Three', 'Four', 'Five'].map((name) => ({
      id: name,
      name,
    }));

    it('shows only the first three tags', () => {
      render(<InterestGroupCard {...props} tags={tags} />);

      expect(screen.getByText('One')).toBeVisible();
      expect(screen.getByText('Three')).toBeVisible();
      expect(screen.getByText('Four')).not.toBeVisible();
      expect(screen.getByText('Five')).not.toBeVisible();
    });

    it('shows no tag list without tags', () => {
      render(<InterestGroupCard {...props} tags={[]} />);

      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
  });

  describe('description', () => {
    let heightSpies: jest.SpyInstance[] = [];
    const restoreHeights = () => {
      heightSpies.forEach((spy) => spy.mockRestore());
      heightSpies = [];
    };
    const mockHeights = (scrollHeight: number, clientHeight: number) => {
      restoreHeights();
      heightSpies = [
        jest
          .spyOn(Element.prototype, 'scrollHeight', 'get')
          .mockImplementation(() => scrollHeight),
        jest
          .spyOn(Element.prototype, 'clientHeight', 'get')
          .mockImplementation(() => clientHeight),
      ];
    };

    afterEach(restoreHeights);

    it('shows no Read more when the text fits in two lines', () => {
      mockHeights(40, 40);
      render(<InterestGroupCard {...props} />);

      expect(screen.getByText(props.shortDescription)).toBeVisible();
      expect(
        screen.queryByRole('button', { name: 'Read more' }),
      ).not.toBeInTheDocument();
    });

    it('expands with Read less and collapses again with Read more', async () => {
      mockHeights(120, 40);
      render(<InterestGroupCard {...props} />);

      await userEvent.click(screen.getByRole('button', { name: 'Read more' }));

      expect(screen.getByText(props.shortDescription)).toBeVisible();
      expect(
        screen.queryByRole('button', { name: 'Read more' }),
      ).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Read less' }));

      expect(
        screen.queryByRole('button', { name: 'Read less' }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Read more' })).toBeVisible();
    });

    describe('when the size changes', () => {
      let resizeCallback: ResizeObserverCallback;
      const disconnect = jest.fn();

      beforeEach(() => {
        disconnect.mockClear();
        globalThis.ResizeObserver = jest.fn((callback) => {
          resizeCallback = callback;
          return { observe: jest.fn(), disconnect, unobserve: jest.fn() };
        }) as unknown as typeof ResizeObserver;
      });

      afterEach(() => {
        delete (globalThis as Partial<typeof globalThis>).ResizeObserver;
      });

      it('shows Read more once the text no longer fits', () => {
        mockHeights(40, 40);
        render(<InterestGroupCard {...props} />);
        expect(
          screen.queryByRole('button', { name: 'Read more' }),
        ).not.toBeInTheDocument();

        mockHeights(120, 40);
        act(() => resizeCallback([], {} as ResizeObserver));

        expect(screen.getByRole('button', { name: 'Read more' })).toBeVisible();
      });

      it('stops observing on unmount', () => {
        mockHeights(40, 40);
        const { unmount } = render(<InterestGroupCard {...props} />);

        unmount();

        expect(disconnect).toHaveBeenCalledTimes(1);
      });
    });
  });
});
