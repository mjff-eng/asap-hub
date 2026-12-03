import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';

type NavigationBlockerContextType = {
  /**
   * Returns the cleanup function
   */
  register: (message?: string) => () => void;
  isBlocked: boolean;
  message: string;
  /**
   * Returns whether the navigation can go ahead now. When it is blocked, asks
   * with the page's discard dialog if there is one and `retry` is given (the
   * dialog runs `retry` if the user discards), or else with the confirm window
   * (window.confirm)
   */
  requestNavigation: (retry?: () => void) => boolean;
  /**
   * Lets the next navigation go through without asking, for callers that
   * already asked the user with their own dialog
   */
  allowNextNavigation: () => void;
  consumeAllowedNavigation: () => boolean;
  /**
   * Lets a page show its own discard dialog instead of the confirm window. The
   * dialog runs `onDiscard`, when given, if the user discards
   */
  setDiscardDialog: (
    open: ((onDiscard?: () => void) => void) | null,
  ) => void;
  openDiscardDialog: (onDiscard?: () => void) => boolean;
};

const defaultMessage =
  'Are you sure you want to leave? Unsaved changes will be lost.';

/**
 * Default context that's safe to use without provider (passthrough behavior)
 */
const defaultContext: NavigationBlockerContextType = {
  register: () => () => {
    /* noop - default cleanup function */
  },
  isBlocked: false,
  message: defaultMessage,
  requestNavigation: () => true,
  allowNextNavigation: () => {
    /* noop - nothing to bypass without a provider */
  },
  consumeAllowedNavigation: () => false,
  setDiscardDialog: () => {
    /* noop - no dialog to show without a provider */
  },
  openDiscardDialog: () => false,
};

const NavigationBlockerContext =
  createContext<NavigationBlockerContextType>(defaultContext);

type NavigationBlockerProviderProps = {
  children: React.ReactNode;
};

export const NavigationBlockerProvider: React.FC<
  NavigationBlockerProviderProps
> = ({ children }) => {
  const [blockerMessage, setBlockerMessage] = useState<string | null>(null);

  const register = useCallback((message: string = defaultMessage) => {
    setBlockerMessage(message);
    return () => {
      setBlockerMessage(null);
    };
  }, []);

  const allowedNavigationRef = useRef(false);
  const allowNextNavigation = useCallback(() => {
    allowedNavigationRef.current = true;
  }, []);
  const consumeAllowedNavigation = useCallback(() => {
    const allowed = allowedNavigationRef.current;
    allowedNavigationRef.current = false;
    return allowed;
  }, []);

  const discardDialogRef = useRef<
    ((onDiscard?: () => void) => void) | null
  >(null);
  const setDiscardDialog = useCallback(
    (open: ((onDiscard?: () => void) => void) | null) => {
      discardDialogRef.current = open;
    },
    [],
  );
  const openDiscardDialog = useCallback((onDiscard?: () => void) => {
    if (!discardDialogRef.current) return false;
    discardDialogRef.current(onDiscard);
    return true;
  }, []);

  const requestNavigation = useCallback(
    (retry?: () => void) => {
      if (!blockerMessage || consumeAllowedNavigation()) {
        return true;
      }
      if (
        retry &&
        openDiscardDialog(() => {
          allowNextNavigation();
          retry();
          // Clears the allowance if retry left without asking again, so a later
          // navigation still asks
          consumeAllowedNavigation();
        })
      ) {
        return false;
      }
      return window.confirm(blockerMessage);
    },
    [
      blockerMessage,
      allowNextNavigation,
      consumeAllowedNavigation,
      openDiscardDialog,
    ],
  );

  const value: NavigationBlockerContextType = {
    register,
    isBlocked: blockerMessage !== null,
    message: blockerMessage ?? defaultMessage,
    requestNavigation,
    allowNextNavigation,
    consumeAllowedNavigation,
    setDiscardDialog,
    openDiscardDialog,
  };

  return (
    <NavigationBlockerContext.Provider value={value}>
      {children}
    </NavigationBlockerContext.Provider>
  );
};

export const useNavigationBlocker = (): NavigationBlockerContextType =>
  useContext(NavigationBlockerContext);

export default NavigationBlockerContext;
