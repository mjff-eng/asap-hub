import {
  Suspense,
  useState,
  useEffect,
  useCallback,
  ComponentProps,
  FC,
  lazy,
  ReactNode,
  useMemo,
  useRef,
} from 'react';
import { useLocation } from 'react-router';
import { css } from '@emotion/react';
import { isModalRoute, tags } from '@asap-hub/routing';
import { ScrollContext } from '@asap-hub/react-context';

import { colourWithAlpha, colour } from '../colors';
import { MenuHeader, OnboardingFooter, ToastStack } from '../organisms';
import { Overlay } from '../atoms';
import {
  mediaFrom,
  mediaBelow,
  menuTransitionMs,
  shortViewportQuery,
} from '../layout';
import { Loading } from '../molecules';
import { usePrevious, useDismiss } from '../hooks';
import { tagSearchIcon } from '../icons';
import { rem, remUnit } from '../pixels';
import { casSidenav } from '../cas-layout';
import { Navigation } from '../atoms/NavigationLink';
import { LoadingUserButton, LoadingMenu } from './LoadingLayout';
import { useScrollToHash } from '../routing';
import { HighlightedNavigationContext } from '../navigation';

const UserMenuButton = lazy(
  () =>
    import(
      /* webpackChunkName: "user-menu-button" */ '../molecules/UserMenuButton'
    ),
);
const MainNavigation = lazy(
  () =>
    import(
      /* webpackChunkName: "main-navigation" */ '../organisms/MainNavigation'
    ),
);
const UserNavigation = lazy(
  () =>
    import(
      /* webpackChunkName: "user-navigation" */ '../organisms/UserNavigation'
    ),
);

// Inside a Suspense boundary, fires only after its lazy siblings have resolved.
const OnMount: FC<{ onMount: () => void }> = ({ onMount }) => {
  useEffect(() => {
    onMount();
  }, [onMount]);
  return null;
};

const menuCollapsedStorageKey = 'asap-crn-menu-collapsed';

// Extra column width to host the scrollbar when the short-viewport rail
// scrolls, so the bar sits beside the icons instead of squeezing them.
const scrollbarAllowance = 16;

export const styles = css({
  position: 'relative',
  minHeight: '100vh',
  maxHeight: '100vh',
  display: 'grid',
  grid: `
    "header     header  search-button"  max-content
    "main-menu  content content"        max-content
    "user-menu  content content"        1fr
    "footer     footer  footer"         auto   / max-content 1fr 72px`,

  [mediaFrom.laptop]: {
    // Full-width top bar row so the logo doesn't shift as the sidebar collapses.
    grid: `
      "header     header   header"  max-content
      "main-menu  content  content" 1fr
      "footer     footer   footer"  auto / ${remUnit(
        casSidenav.open,
      )} 1fr 72px`,
    transition: `grid-template-columns ${menuTransitionMs}ms ease`,
  },
});
// Desktop only; the mobile drawer overlays and ignores the column width.
const collapsedStyles = css({
  [mediaFrom.laptop]: {
    gridTemplateColumns: `${remUnit(casSidenav.closed)} 1fr 72px`,
  },
  // Widen the rail by the scrollbar strip when it scrolls, so the icons keep
  // their full width and stay centred.
  [shortViewportQuery]: {
    gridTemplateColumns: `${remUnit(
      casSidenav.closed + scrollbarAllowance,
    )} 1fr 72px`,
  },
});

export const headerStyles = css({
  gridArea: 'header',

  boxSizing: 'border-box',
  borderBottom: `1px solid ${colour.border.tertiary}`,
  [mediaFrom.laptop]: {
    display: 'flex',
    alignItems: 'stretch',
  },
});
const headerMenuShownStyles = css({
  [mediaBelow.laptop]: {
    borderBottom: '1px solid transparent', // box shadow only above drawer instead
  },
});

export const contentStyles = css({
  gridRow: 'header-end / -2',
  gridColumn: '1 / -1',
  [mediaFrom.laptop]: {
    gridColumn: 'content',
    borderLeft: `1px solid ${colour.border.tertiary}`,
  },
  overflowY: 'auto',

  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',

  backgroundColor: colour.background.secondary,
});

const overlayStyles = css({
  gridRow: 'main-menu / -1',
  gridColumn: '1 / -1',

  visibility: 'hidden',
  [mediaFrom.laptop]: {
    display: 'none',
  },
});
const overlayMenuShownStyles = css({
  visibility: 'visible',
});

export const userButtonStyles = css({
  [mediaBelow.laptop]: {
    display: 'none',
  },

  borderBottom: `1px solid ${colour.border.tertiary}`,
  borderLeft: `1px solid ${colour.border.tertiary}`,

  display: 'flex',
  justifyContent: 'flex-end',
  alignContent: 'center',

  // Sit at the right of the full-width header row, no dividing borders.
  [mediaFrom.laptop]: {
    gridColumn: '2 / 3',
    gridRow: '1 / 2',
    justifySelf: 'end',
    border: 'none',
    zIndex: 1,
  },
});

export const menuStyles = css({
  backgroundColor: colour.background.primary,
  gridRow: `main-menu`,
  gridColumnStart: '1',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  maxWidth: '100vw',
  [mediaFrom.laptop]: {
    overflow: 'visible',
  },
  // Too short to fit the nav: scroll so every item is reachable, keeping the
  // default scrollbar (matching the content area). The rail column is widened
  // by the scrollbar strip so the bar never squeezes the icons; pad the bottom
  // so the last item clears the fixed cookie button.
  [shortViewportQuery]: {
    overflowY: 'auto',
    paddingBottom: rem(72),
  },
  [mediaBelow.laptop]: {
    maxWidth: rem(302),
    gridRow: `main-menu/-1`,
    gridColumn: 'main-menu/-2',
    visibility: 'hidden',
    // The drawer height is split between its two sections, which scroll on
    // their own, so the drawer itself must not scroll as one.
    overflow: 'hidden',
    display: 'none',
    transform: 'translateX(-100%)',
    transition: `transform 250ms ease, visibility 0s 250ms`,
    boxShadow: `0 -1px 0 ${colour.neutral[100]}`, // instead of header border bottom
  },
});
const menuMenuShownStyles = css({
  [mediaBelow.laptop]: {
    visibility: 'visible',
    transform: 'translateX(0)',
    transition: `transform 250ms ease`,
    display: 'flex',
  },
});

const mainMenuStyles = css({
  gridArea: 'main-menu',

  [mediaBelow.laptop]: {
    boxShadow: `0 -1px 0 ${colour.neutral[100]}`, // instead of header border bottom
    // Main nav gets 60% of the drawer height, the user nav 40%.
    flex: '3 3 0',
    minHeight: 0,
    overflowY: 'auto',
  },
});

export const searchButtonAreaStyles = css({
  gridArea: 'search-button',
  boxSizing: 'border-box',
  borderBottom: `1px solid ${colour.border.tertiary}`,
  borderLeft: `1px solid ${colour.border.tertiary}`,
  // The header spans full width on desktop, so pin this to the header row.
  [mediaFrom.laptop]: {
    gridColumn: '3 / 4',
    gridRow: '1 / 2',
    zIndex: 1,
  },
  display: 'flex',
  svg: {
    fill: colour.foreground.primary,
  },
  '& .active': {
    svg: {
      fill: colour.foreground.brand,
    },
  },
  // Target the Navigation's inner div that renders the Search button
  // See https://asaphub.atlassian.net/browse/ASAP-1333
  // I'd rather have a property `overrideStyles` in `Navigation`, but
  // the problem is that even with that we won't be able to target the
  // `a` tag in it, so this custom override is needed.
  '& > a': {
    width: '100%',
    height: '100%',
  },
  '& > a > div': {
    padding: 0,
    height: '100%',
    width: '100%',
    justifyItems: 'center',
  },
});
const SearchIconStyles = css({
  width: rem(48),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
});
const userMenuStyles = css({
  backgroundColor: colour.background.primary,
  gridArea: 'user-menu',
  flexGrow: 1,
  [mediaBelow.laptop]: {
    flex: '2 2 0',
    minHeight: 0,
    overflowY: 'auto',
  },
  [mediaFrom.laptop]: {
    gridArea: 'content',

    display: 'none',

    position: 'absolute',
    top: '6px',
    right: '24px',

    border: `1px solid ${colour.border.tertiary}`,
    boxShadow: `0 2px 6px 0 ${colourWithAlpha(colour.neutral[200], 0.34)}`,
  },
});
const userMenuShownStyles = css({
  [mediaBelow.laptop]: {
    backgroundColor: colour.background.tertiary,
  },
  // The 90vh cap and own scrollbar are for the desktop dropdown only.
  [mediaFrom.laptop]: {
    display: 'unset',
    maxHeight: '95vh',
    overflowY: 'scroll',
  },
});

type LayoutProps = {
  readonly children: ReactNode;
} & Partial<ComponentProps<typeof OnboardingFooter>> &
  ComponentProps<typeof MainNavigation> &
  ComponentProps<typeof UserNavigation> &
  ComponentProps<typeof UserMenuButton>;
const Layout: FC<LayoutProps> = ({
  children,
  onboardable,
  onboardModalHref,
  canViewAnalytics,
  ...userNavProps
}) => {
  // Mobile-only hamburger drawer (left side navigation)
  const [drawerShown, setDrawerShown] = useState(false);
  // Desktop user menu dropdown (top-right profile)
  const [userMenuShown, setUserMenuShown] = useState(false);
  // Desktop-only collapsed (icon-only) main navigation, persisted per user.
  const [menuCollapsed, setMenuCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(menuCollapsedStorageKey) === 'true';
    } catch {
      return false;
    }
  });
  // Stay expanded until the lazy menu mounts, so the full-width loading shimmer
  // doesn't overflow the narrow collapsed rail.
  const [menuLoaded, setMenuLoaded] = useState(false);
  const markMenuLoaded = useCallback(() => setMenuLoaded(true), []);
  const [menuAnimating, setMenuAnimating] = useState(false);
  const [highlightedHref, setHighlightedHref] = useState<string>();
  const highlightedNavigation = useMemo(
    () => ({ highlightedHref, setHighlightedHref }),
    [highlightedHref],
  );
  const animateTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(
    () => () => {
      if (animateTimer.current) clearTimeout(animateTimer.current);
    },
    [],
  );
  const toggleMenuCollapsed = useCallback(
    () =>
      setMenuCollapsed((prev) => {
        const next = !prev;
        try {
          localStorage.setItem(menuCollapsedStorageKey, String(next));
        } catch {
          // storage may be unavailable (e.g. privacy mode); state still updates
        }
        setMenuAnimating(true);
        if (animateTimer.current) clearTimeout(animateTimer.current);
        animateTimer.current = setTimeout(
          () => setMenuAnimating(false),
          menuTransitionMs,
        );
        return next;
      }),
    [],
  );

  let location: ReturnType<typeof useLocation> | undefined;
  let prevLocation: ReturnType<typeof useLocation> | undefined;
  const mainRef = useRef<HTMLDivElement>(null);
  const userButtonRef = useRef<HTMLButtonElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  // This hook *is* called unconditionally despite what rules-of-hooks says
  /* eslint-disable react-hooks/rules-of-hooks */
  try {
    location = useLocation();
    prevLocation = usePrevious(location);
    useScrollToHash();
  } catch {
    // If there is no router, fine, never auto-close the menu
  }
  /* eslint-enable react-hooks/rules-of-hooks */

  useEffect(() => {
    setDrawerShown(false);
    setUserMenuShown(false);
  }, [location]);

  useDismiss(
    [userButtonRef, userMenuRef],
    () => setUserMenuShown(false),
    userMenuShown,
  );
  useEffect(() => {
    const pathname = location?.pathname;
    const prevPathname = prevLocation?.pathname;
    if (pathname !== prevPathname && !isModalRoute(prevPathname, pathname)) {
      mainRef.current?.scrollTo(0, 0);
    }
  }, [location, prevLocation, mainRef]);

  const scrollToTop = (options?: ScrollToOptions) => {
    mainRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth',
      ...options,
    });
  };

  return (
    <HighlightedNavigationContext.Provider value={highlightedNavigation}>
      <ToastStack>
        <article
          data-testid="layout-article-testid"
          css={[
            styles,
            menuCollapsed && menuLoaded && collapsedStyles,
            drawerShown || userMenuShown || { overflow: 'hidden' },
          ]}
        >
          {/* order relevant for overlap */}
          <div css={[headerStyles, drawerShown && headerMenuShownStyles]}>
            <MenuHeader
              enabled={userNavProps.userOnboarded}
              menuOpen={drawerShown}
              onToggleMenu={() => setDrawerShown((prev) => !prev)}
            />
          </div>
          <div css={userButtonStyles}>
            <Suspense fallback={<LoadingUserButton />}>
              <UserMenuButton
                ref={userButtonRef}
                onClick={() => setUserMenuShown((prev) => !prev)}
                open={userMenuShown}
                {...userNavProps}
              />
            </Suspense>
          </div>
          <div css={searchButtonAreaStyles}>
            <Navigation squareBorder href={tags({}).$}>
              <div css={SearchIconStyles}>{tagSearchIcon}</div>
            </Navigation>
          </div>
          <ScrollContext.Provider value={{ scrollToTop }}>
            <main ref={mainRef} css={contentStyles}>
              {children}
            </main>
          </ScrollContext.Provider>
          <div css={[overlayStyles, drawerShown && overlayMenuShownStyles]}>
            <Overlay
              shown={drawerShown}
              onClick={() => setDrawerShown(false)}
            />
          </div>
          <div css={[menuStyles, drawerShown && menuMenuShownStyles]}>
            <div css={[mainMenuStyles]}>
              <Suspense fallback={<LoadingMenu />}>
                <OnMount onMount={markMenuLoaded} />
                <MainNavigation
                  userOnboarded={userNavProps.userOnboarded}
                  canViewAnalytics={canViewAnalytics}
                  collapsed={menuCollapsed}
                  animating={menuAnimating}
                  onToggleCollapse={toggleMenuCollapsed}
                />
              </Suspense>
            </div>
            <div
              css={[
                userMenuStyles,
                (drawerShown || userMenuShown) && userMenuShownStyles,
              ]}
              ref={userMenuRef}
            >
              <Suspense fallback={<Loading />}>
                <UserNavigation {...userNavProps} />
              </Suspense>
            </div>
          </div>
          {onboardable && (
            <div css={{ gridArea: 'footer', marginTop: rem(48) }}>
              <OnboardingFooter
                onboardModalHref={onboardModalHref}
                onboardable={onboardable}
              />
            </div>
          )}
        </article>
      </ToastStack>
    </HighlightedNavigationContext.Provider>
  );
};

export default Layout;
