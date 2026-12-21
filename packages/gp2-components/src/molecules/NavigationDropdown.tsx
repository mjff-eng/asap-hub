import {
  activePrimaryStyles,
  colour,
  mediaBelow,
  mediaFrom,
  pixels,
  text,
  useDismiss,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { dropdownBodyStyles } from '../dropdown-styles';
import { ChevronDownNewIcon, ChevronUpNewIcon } from '../icons';
import { headerMenuItemSlotStyles } from '../layout';
import DropdownOption from './DropdownOption';

const { rem } = pixels;

const containerStyles = css({
  position: 'relative',
  [mediaBelow.laptop]: {
    position: 'static',
    display: 'flex',
    flexDirection: 'column',
    gap: rem(12),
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
  // A tapped or clicked button keeps :hover on touch screens and :focus
  // everywhere, which would leave Groups grey after it opens.
  ':focus-visible': {
    backgroundColor: colour.background.tertiary,
  },
  '@media (hover: hover)': {
    ':hover': {
      backgroundColor: colour.background.tertiary,
    },
  },
  [mediaBelow.laptop]: {
    width: '100%',
    height: 'auto',
    padding: `${rem(8)} ${rem(12)}`,
    borderRadius: rem(8),
  },
});

const labelStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: rem(4),
  [mediaBelow.laptop]: {
    gap: rem(8),
  },
});

const chevronStyles = css({
  display: 'flex',
});

const selectedStyles = css({
  fontWeight: text.headlineStyles['body/medium'].fontWeight,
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
    margin: `0 ${rem(24)} 0 ${rem(12)}`,
    padding: `0 0 0 ${rem(12)}`,
    border: 'none',
    borderLeft: `1px solid ${colour.border.secondary}`,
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

const desktopActiveStyles = css({
  [mediaFrom.laptop]: css(activePrimaryStyles, selectedStyles),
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
          active && desktopActiveStyles,
          menuShown && !active && [activePrimaryStyles, selectedStyles],
          menuShown && !active && openInHeaderStyles,
        ]}
        onClick={() => setMenuShown(!menuShown)}
      >
        <span css={labelStyles}>
          {label}
          <span aria-hidden="true" css={chevronStyles}>
            {menuShown ? (
              <ChevronUpNewIcon size={16} />
            ) : (
              <ChevronDownNewIcon size={16} />
            )}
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
