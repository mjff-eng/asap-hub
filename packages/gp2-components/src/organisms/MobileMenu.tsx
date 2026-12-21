import { pixels } from '@asap-hub/react-components';
import { useCurrentUserGP2 } from '@asap-hub/react-context';
import { css } from '@emotion/react';
import { ComponentProps, ReactNode, useEffect, useRef, useState } from 'react';
import { dropdownBodyStyles } from '../dropdown-styles';
import DropdownDivider from '../molecules/DropdownDivider';
import UserAccountButton from '../molecules/UserAccountButton';
import UserAccountLinks from '../molecules/UserAccountLinks';
import UserMenuFooter from '../molecules/UserMenuFooter';
import UserAccountPanel from './UserAccountPanel';

const { rem } = pixels;

const viewStyles = css(dropdownBodyStyles, {
  border: 'none',
  borderRadius: `0 0 ${rem(8)} ${rem(8)}`,
  outline: 'none',
});

type MobileMenuView = 'main' | 'account';

type MobileMenuProps = ComponentProps<typeof UserAccountLinks> & {
  readonly menuShown: boolean;
  readonly children: ReactNode;
};

const MobileMenu: React.FC<MobileMenuProps> = ({
  menuShown,
  children,
  ...userAccountLinksProps
}) => {
  const [view, setView] = useState<MobileMenuView>('main');
  const viewReference = useRef<HTMLDivElement>(null);
  const focusView = useRef(false);
  const { firstName, lastName, avatarUrl } = useCurrentUserGP2() || {};

  useEffect(() => {
    if (!menuShown) {
      setView('main');
    }
  }, [menuShown]);

  useEffect(() => {
    if (focusView.current) {
      focusView.current = false;
      viewReference.current?.focus();
    }
  }, [view]);

  const showView = (nextView: MobileMenuView) => {
    focusView.current = true;
    setView(nextView);
  };

  return (
    <div css={viewStyles} ref={viewReference} tabIndex={-1}>
      {view === 'account' ? (
        <UserAccountPanel
          {...userAccountLinksProps}
          onBack={() => showView('main')}
        />
      ) : (
        <>
          <UserAccountButton
            firstName={firstName}
            lastName={lastName}
            avatarUrl={avatarUrl}
            onClick={() => showView('account')}
          />
          <DropdownDivider />
          {children}
          <DropdownDivider />
          <UserMenuFooter />
        </>
      )}
    </div>
  );
};

export default MobileMenu;
