import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect, MouseEvent } from 'react';
import {
  NavigationBlockerProvider,
  useNavigationBlocker,
} from '../NavigationBlockerContext';
import { useBlockedClick } from '../useBlockedClick';

describe('useBlockedClick', () => {
  beforeEach(() => {
    jest.spyOn(window, 'confirm').mockImplementation(() => true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('calls original onClick when not blocked', () => {
    const originalOnClick = jest.fn();

    const TestComponent = () => {
      const blockedClick = useBlockedClick(originalOnClick);
      return <button onClick={blockedClick}>Click me</button>;
    };

    render(
      <NavigationBlockerProvider>
        <TestComponent />
      </NavigationBlockerProvider>,
    );

    fireEvent.click(screen.getByText('Click me'));
    expect(originalOnClick).toHaveBeenCalledTimes(1);
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it('shows confirm when blocked and calls onClick if confirmed', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    const originalOnClick = jest.fn();

    const TestComponent = () => {
      const { register } = useNavigationBlocker();
      const blockedClick = useBlockedClick(originalOnClick);

      useEffect(() => {
        const cleanup = register('Are you sure?');
        return cleanup;
      }, [register]);

      return <button onClick={blockedClick}>Click me</button>;
    };

    render(
      <NavigationBlockerProvider>
        <TestComponent />
      </NavigationBlockerProvider>,
    );

    fireEvent.click(screen.getByText('Click me'));
    expect(window.confirm).toHaveBeenCalledWith('Are you sure?');
    expect(originalOnClick).toHaveBeenCalledTimes(1);
  });

  it('prevents default and does not call onClick when blocked and user cancels', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(false);
    const originalOnClick = jest.fn();

    const TestComponent = () => {
      const { register } = useNavigationBlocker();
      const blockedClick = useBlockedClick(originalOnClick);

      useEffect(() => {
        const cleanup = register('Are you sure?');
        return cleanup;
      }, [register]);

      return <button onClick={blockedClick}>Click me</button>;
    };

    render(
      <NavigationBlockerProvider>
        <TestComponent />
      </NavigationBlockerProvider>,
    );

    const button = screen.getByText('Click me');
    fireEvent.click(button);

    expect(window.confirm).toHaveBeenCalledWith('Are you sure?');
    expect(originalOnClick).not.toHaveBeenCalled();
  });

  it('works when no original onClick is provided', () => {
    const TestComponent = () => {
      const blockedClick = useBlockedClick();
      return <button onClick={blockedClick}>Click me</button>;
    };

    render(
      <NavigationBlockerProvider>
        <TestComponent />
      </NavigationBlockerProvider>,
    );

    // Should not throw and should not trigger confirm since no blocker is registered
    fireEvent.click(screen.getByText('Click me'));
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it('works without provider (passthrough behavior)', () => {
    const originalOnClick = jest.fn();

    const TestComponent = () => {
      const blockedClick = useBlockedClick(originalOnClick);
      return <button onClick={blockedClick}>Click me</button>;
    };

    // Render without NavigationBlockerProvider
    render(<TestComponent />);

    fireEvent.click(screen.getByText('Click me'));
    expect(originalOnClick).toHaveBeenCalledTimes(1);
    expect(window.confirm).not.toHaveBeenCalled();
  });

  describe('when blocked', () => {
    let discard: (() => void) | undefined;
    const BlockedButton = ({
      onClick,
      withDialog = false,
    }: {
      onClick: () => void;
      withDialog?: boolean;
    }) => {
      const { register, setDiscardDialog } = useNavigationBlocker();
      const blockedClick = useBlockedClick(onClick);

      useEffect(() => {
        const cleanup = register('Are you sure?');
        if (withDialog) {
          setDiscardDialog((onDiscard) => {
            discard = onDiscard;
          });
        }
        return cleanup;
      }, [register, setDiscardDialog, withDialog]);

      return <button onClick={blockedClick}>Click me</button>;
    };

    beforeEach(() => {
      discard = undefined;
    });

    it.each`
      modifier
      ${{ metaKey: true }}
      ${{ ctrlKey: true }}
      ${{ shiftKey: true }}
      ${{ altKey: true }}
      ${{ button: 1 }}
    `(
      'lets a click that opens elsewhere through without asking ($modifier)',
      ({ modifier }) => {
        const onClick = jest.fn();
        render(
          <NavigationBlockerProvider>
            <BlockedButton onClick={onClick} withDialog />
          </NavigationBlockerProvider>,
        );

        fireEvent.click(screen.getByText('Click me'), modifier);

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(discard).toBeUndefined();
        expect(window.confirm).not.toHaveBeenCalled();
      },
    );

    it("asks with the page's discard dialog and repeats the click when the user discards", () => {
      const onClick = jest.fn();
      render(
        <NavigationBlockerProvider>
          <BlockedButton onClick={onClick} withDialog />
        </NavigationBlockerProvider>,
      );

      fireEvent.click(screen.getByText('Click me'));
      expect(onClick).not.toHaveBeenCalled();
      expect(window.confirm).not.toHaveBeenCalled();

      act(() => discard?.());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(window.confirm).not.toHaveBeenCalled();
    });
  });

  it('passes event to original onClick handler', () => {
    const originalOnClick = jest.fn((e: MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
    });

    const TestComponent = () => {
      const blockedClick = useBlockedClick(originalOnClick);
      return <button onClick={blockedClick}>Click me</button>;
    };

    render(
      <NavigationBlockerProvider>
        <TestComponent />
      </NavigationBlockerProvider>,
    );

    fireEvent.click(screen.getByText('Click me'));
    expect(originalOnClick).toHaveBeenCalledTimes(1);
    expect(originalOnClick.mock.calls[0]![0]).toHaveProperty('preventDefault');
  });
});
