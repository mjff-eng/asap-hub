import {
  activePrimaryStyles,
  chevronDownIcon,
  chevronUpIcon,
  colour,
  mediaBelow,
  mediaFrom,
  pixels,
  useDismiss,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { dropdownBodyStyles } from '../dropdown-styles';
import { headerMenuItemSlotStyles } from '../layout';
import DropdownOption from './DropdownOption';

const { rem } = pixels;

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
  height: '100%',
  margin: 0,
  padding: `0 ${rem(16)}`,
  border: 'none',
  borderRadius: rem(4),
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

// The chevron icons set their stroke on an inner group, so the svg stroke of the active styles doesn't reach it.
const activeChevronStyles = css({
  'svg [stroke]:not([stroke="none"])': {
    stroke: colour.foreground.brand,
  },
});

const menuStyles = css(dropdownBodyStyles, {
  margin: 0,
  listStyle: 'none',
  position: 'absolute',
  top: '100%',
  left: 0,
  zIndex: 1,
  minWidth: '100%',
  whiteSpace: 'nowrap',
  [mediaBelow.laptop]: {
    position: 'static',
    display: 'block',
    padding: `0 0 0 ${rem(40)}`,
    border: 'none',
    borderRadius: 0,
    boxShadow: 'none',
    backgroundColor: 'unset',
  },
});

const openInHeaderStyles = css({
  [mediaFrom.laptop]: {
    backgroundColor: colour.background['hover-brand'],
    ':hover, :focus': {
      backgroundColor: colour.background['hover-brand'],
    },
  },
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
    <div css={[containerStyles, headerMenuItemSlotStyles]} ref={reference}>
      <button
        type="button"
        aria-expanded={menuShown}
        css={[
          buttonStyles,
          (active || menuShown) && activePrimaryStyles,
          menuShown && !active && openInHeaderStyles,
        ]}
        onClick={() => setMenuShown(!menuShown)}
      >
        <span css={labelStyles}>
          {label}
          <span
            aria-hidden="true"
            css={[chevronStyles, (active || menuShown) && activeChevronStyles]}
          >
            {menuShown ? chevronUpIcon : chevronDownIcon}
          </span>
        </span>
      </button>
      {menuShown && (
        <ul css={menuStyles} onClick={closeMenu}>
          {items.map(({ label: itemLabel, href }) => (
            <li key={href}>
              <DropdownOption href={href}>{itemLabel}</DropdownOption>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default NavigationDropdown;
