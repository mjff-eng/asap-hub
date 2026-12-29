import {
  colour,
  mediaFrom,
  Loading,
  Overlay,
  ToastStack,
  usePrevious,
  useScrollToHash,
} from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';
import { isModalRoute } from '@asap-hub/routing';
import { css } from '@emotion/react';
import {
  ComponentProps,
  createRef,
  FC,
  lazy,
  ReactNode,
  Suspense,
  useEffect,
  useState,
} from 'react';
import { useLocation } from 'react-router';
import UserMenu from '../molecules/UserMenu';
import { MobileMenu, NavigationHeader } from '../organisms';

const MainNavigation = lazy(
  () =>
    import(
      /* webpackChunkName: "main-navigation" */ '../organisms/MainNavigation'
    ),
);

const styles = css({
  height: '100%',
  minHeight: '100vh',
  position: 'relative',
  display: 'grid',
  grid: `
    "header     header"  max-content
    "main-menu  content" max-content
    "user-menu  content" 1fr / 70% 1fr
`,
  [mediaFrom.laptop]: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
});

const headerStyles = css({
  gridArea: 'header',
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

const menuStyles = css({
  backgroundColor: colour.background.primary,
  gridColumnStart: '1',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gridRow: `main-menu/-1`,
  visibility: 'hidden',
  transform: 'translateX(-100%)',
  transition: `transform 250ms ease, visibility 0s 250ms`,
  [mediaFrom.laptop]: {
    display: 'none',
  },
});

const fullWidthMenuStyles = css({
  gridColumn: '1 / -1',
  alignSelf: 'start',
  maxHeight: '100%',
  backgroundColor: 'transparent',
});

const menuMenuShownStyles = css({
  visibility: 'visible',
  transform: 'translateX(0)',
  transition: `transform 250ms ease`,
});

const mainMenuStyles = css({
  gridArea: 'main-menu',
});
const userMenuStyles = css({
  backgroundColor: colour.background.tertiary,
  gridArea: 'user-menu',
  flexGrow: 1,
});

type LayoutProps = {
  readonly children: ReactNode;
} & Omit<ComponentProps<typeof UserMenu>, 'menuShown' | 'closeUserMenu'>;
const Layout: FC<LayoutProps> = ({
  children,
  projects,
  workingGroups,
  interestGroups = [],
  userId,
}) => {
  const [menuShown, setMenuShown] = useState(false);
  const { isEnabled } = useFlags();
  const showMobileMenu = isEnabled('GP2_INTEREST_GROUPS');

  let location: ReturnType<typeof useLocation> | undefined;
  let prevLocation: ReturnType<typeof useLocation> | undefined;
  const mainRef = createRef<HTMLDivElement>();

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
    setMenuShown(false);
  }, [location]);
  useEffect(() => {
    const pathname = location?.pathname;
    const prevPathname = prevLocation?.pathname;
    if (pathname !== prevPathname && !isModalRoute(prevPathname, pathname)) {
      mainRef.current?.scrollTo(0, 0);
    }
  }, [location, prevLocation, mainRef]);

  return (
    <ToastStack>
      <article css={styles}>
        <div css={headerStyles}>
          <NavigationHeader
            menuShown={menuShown}
            onToggleMenu={setMenuShown}
            userId={userId}
            projects={projects}
            workingGroups={workingGroups}
            interestGroups={interestGroups}
          />
        </div>

        <div
          css={css({
            gridRow: 'header-end / -1',
            gridColumn: '1 / -1',
            flex: 1,
            overflowY: 'auto',
            position: 'relative',
          })}
        >
          <main ref={mainRef}>{children}</main>
        </div>
        <div css={[overlayStyles, menuShown && overlayMenuShownStyles]}>
          <Overlay shown={menuShown} onClick={() => setMenuShown(false)} />
        </div>
        {showMobileMenu ? (
          <div
            css={[
              menuStyles,
              fullWidthMenuStyles,
              menuShown && menuMenuShownStyles,
            ]}
          >
            <MobileMenu
              menuShown={menuShown}
              userId={userId}
              projects={projects}
              workingGroups={workingGroups}
              interestGroups={interestGroups}
            >
              <Suspense fallback={<Loading />}>
                <MainNavigation />
              </Suspense>
            </MobileMenu>
          </div>
        ) : (
          <div css={[menuStyles, menuShown && menuMenuShownStyles]}>
            <div css={[mainMenuStyles]}>
              <Suspense fallback={<Loading />}>
                <MainNavigation />
              </Suspense>
            </div>
            <div css={[userMenuStyles]}>
              <UserMenu
                userId={userId}
                projects={projects}
                workingGroups={workingGroups}
                interestGroups={interestGroups}
                closeUserMenu={setMenuShown}
              />
            </div>
          </div>
        )}
      </article>
    </ToastStack>
  );
};

export default Layout;
