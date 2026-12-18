import {
  activePrimaryStyles,
  casHeader,
  chevronDownIcon,
  chevronUpIcon,
  colour,
  colourWithAlpha,
  mediaBelow,
  mediaFrom,
  NavigationLink,
  pixels,
  useDismiss,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';

const { rem, remUnit } = pixels;

const containerStyles = css({
  position: 'relative',
  [mediaBelow.laptop]: {
    position: 'static',
  },
});

const buttonStyles = css({
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  height: remUnit(casHeader.gp2.height),
  margin: 0,
  padding: `0 ${rem(16)}`,
  border: 'none',
  backgroundColor: 'unset',
  color: 'unset',
  font: 'inherit',
  cursor: 'pointer',
  stroke: colour.foreground.tertiary,
  svg: {
    stroke: colour.foreground.primary,
  },
  ':hover, :focus': {
    backgroundColor: colour.background.tertiary,
  },
  [mediaBelow.laptop]: {
    width: '100%',
    height: 'auto',
    padding: rem(16),
  },
});

const labelStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(4),
  [mediaBelow.laptop]: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
});

const chevronStyles = css({
  display: 'flex',
  svg: {
    width: rem(16),
    height: rem(16),
  },
});

const menuStyles = css({
  boxSizing: 'border-box',
  margin: 0,
  listStyle: 'none',
  position: 'absolute',
  zIndex: 1,
  minWidth: '100%',
  padding: rem(8),
  whiteSpace: 'nowrap',
  backgroundColor: colour.background.primary,
  border: `1px solid ${colour.border.tertiary}`,
  boxShadow: `0 2px 6px 0 ${colourWithAlpha(colour.neutral[200], 0.34)}`,
  [mediaBelow.laptop]: {
    position: 'static',
    margin: `0 0 0 ${rem(16)}`,
    padding: `0 0 0 ${rem(8)}`,
    border: 'none',
    borderLeft: `1px solid ${colour.border.tertiary}`,
    boxShadow: 'none',
    backgroundColor: 'unset',
  },
});

const desktopActiveStyles = css({
  [mediaFrom.laptop]: activePrimaryStyles,
});

type NavigationDropdownProps = {
  readonly label: string;
  readonly items: ReadonlyArray<{
    readonly label: string;
    readonly href: string;
  }>;
};

const NavigationDropdown: React.FC<NavigationDropdownProps> = ({
  label,
  items,
}) => {
  const reference = useRef<HTMLDivElement>(null);
  const references = useMemo(() => [reference], []);
  const [menuShown, setMenuShown] = useState(false);
  const closeMenu = useCallback(() => setMenuShown(false), []);
  const { pathname } = useLocation();
  const active = items.some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

  useDismiss(references, closeMenu, menuShown);

  return (
    <div css={containerStyles} ref={reference}>
      <button
        type="button"
        aria-expanded={menuShown}
        css={[
          buttonStyles,
          active && desktopActiveStyles,
          menuShown && !active && activePrimaryStyles,
        ]}
        onClick={() => setMenuShown(!menuShown)}
      >
        <span css={labelStyles}>
          {label}
          <span aria-hidden="true" css={chevronStyles}>
            {menuShown ? chevronUpIcon : chevronDownIcon}
          </span>
        </span>
      </button>
      {menuShown && (
        <ul css={menuStyles} onClick={closeMenu}>
          {items.map(({ label: itemLabel, href }) => (
            <li key={href}>
              <NavigationLink href={href}>{itemLabel}</NavigationLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default NavigationDropdown;
