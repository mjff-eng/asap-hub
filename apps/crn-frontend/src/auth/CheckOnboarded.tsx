import { User } from '@asap-hub/auth';
import { useCurrentUserCRN } from '@asap-hub/react-context';
import { logout, network, staticPages } from '@asap-hub/routing';
import { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router';

interface CheckOnboardedProps {
  children: ReactNode;
}

export const navigationPromptHandler = (
  user: User | null,
  pathname: string,
) => {
  const isAllowed = (route: string) =>
    pathname === route || pathname.startsWith(`${route}/`);
  const isNavigationBlocked =
    user && !user.onboarded
      ? pathname !== '/' &&
        ![
          network({}).users({}).user({ userId: user.id }).$,
          staticPages({}).terms({}).$,
          staticPages({}).privacyPolicy({}).$,
          logout({}).$,
        ].some(isAllowed)
      : false;

  if (isNavigationBlocked) {
    window.alert('This link will be available when your profile is complete');
    return false;
  }
  return undefined;
};

const CheckOnboarded: React.FC<CheckOnboardedProps> = ({ children }) => {
  const user = useCurrentUserCRN();
  const location = useLocation();

  // Note: React Router v6 removed history.block()
  // We now check on each navigation attempt
  useEffect(() => {
    navigationPromptHandler(user, location.pathname);
  }, [user, location.pathname]);

  if (!user) {
    throw new Error(
      'No current user is authenticated. CheckOnboarded expects that a general auth check has already been done and the current user is known.',
    );
  }

  const ownProfilePath = network({}).users({}).user({ userId: user.id }).$;

  if (user.onboarded) {
    return <>{children}</>;
  }

  // For non-onboarded users, redirect to profile if not already there
  // Use Navigate component synchronously during render for immediate redirect
  if (!location.pathname.startsWith(ownProfilePath)) {
    return <Navigate to={ownProfilePath} replace />;
  }

  return <>{children}</>;
};

export default CheckOnboarded;
