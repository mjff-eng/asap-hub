import {
  Avatar,
  chevronDownIcon,
  chevronUpIcon,
  colourWithAlpha,
  mediaBelow,
  pixels,
  colour,
  text,
} from '@asap-hub/react-components';
import { useCurrentUserGP2, useFlags } from '@asap-hub/react-context';
import { css } from '@emotion/react';
import { ComponentProps, useEffect, useRef, useState } from 'react';

import { ChevronDownNewIcon, ChevronUpNewIcon } from '../icons';
import UserMenu from '../molecules/UserMenu';

const { rem, unitlessLineHeight } = pixels;

const buttonStyles = css({
  width: rem(80),
  margin: 0,
  padding: 0,
  border: 'none',
  backgroundColor: 'unset',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
});

const buttonWithNameStyles = css({
  width: 'auto',
  whiteSpace: 'nowrap',
  color: colour.foreground.primary,
  font: 'inherit',
});

const nameStyles = css({
  ...text.headlineStyles['body/medium'],
  lineHeight: unitlessLineHeight(16, 24),
});

const userMenuStyles = css({
  backgroundColor: colour.background.primary,
  display: 'none',
  position: 'absolute',
  border: `1px solid ${colour.border.tertiary}`,
  boxShadow: `0 2px 6px 0 ${colourWithAlpha(colour.neutral[200], 0.34)}`,
  right: 5,
});

const accountMenuStyles = css({
  boxSizing: 'border-box',
  width: rem(339),
  backgroundColor: colour.background.secondary,
  border: `1px solid ${colour.border.button.secondary.hover}`,
  borderRadius: rem(4),
  boxShadow: `0 0 ${rem(16)} 0 ${colour.neutral['900-A12']}`,
});

const userMenuShownStyles = css({
  zIndex: 1,
  [mediaBelow.laptop]: {
    backgroundColor: colour.background.tertiary,
  },
  display: 'unset',
});

type UserNavigationProps = Omit<
  ComponentProps<typeof UserMenu>,
  'closeUserMenu'
>;

const UserNavigation: React.FC<UserNavigationProps> = (userNavigationProps) => {
  const reference = useRef<HTMLDivElement>(null);
  const [menuShown, setMenuShown] = useState(false);
  const { firstName, lastName, avatarUrl } = useCurrentUserGP2() || {};
  const { isEnabled } = useFlags();
  const showAccountMenu = isEnabled('GP2_INTEREST_GROUPS');
  const newChevron = menuShown ? <ChevronUpNewIcon /> : <ChevronDownNewIcon />;
  const legacyChevron = menuShown ? chevronUpIcon : chevronDownIcon;

  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (
        reference.current &&
        !reference.current.contains(event.target as Node)
      ) {
        setMenuShown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setMenuShown, reference]);
  return (
    <div css={css({ position: 'relative' })} ref={reference}>
      <button
        aria-label="Toggle User Menu"
        css={[buttonStyles, showAccountMenu && buttonWithNameStyles]}
        onClick={(event) => {
          setMenuShown(!menuShown);
          event.preventDefault();
        }}
      >
        {showAccountMenu && (
          <span css={nameStyles}>
            {firstName} {lastName}
          </span>
        )}
        <Avatar
          imageUrl={avatarUrl}
          firstName={firstName}
          lastName={lastName}
          overrideStyles={css({ width: rem(40) })}
        />
        {showAccountMenu ? newChevron : legacyChevron}
      </button>
      <div
        css={css([
          userMenuStyles,
          showAccountMenu && accountMenuStyles,
          menuShown && userMenuShownStyles,
        ])}
      >
        <UserMenu {...userNavigationProps} closeUserMenu={setMenuShown} />
      </div>
    </div>
  );
};

export default UserNavigation;
