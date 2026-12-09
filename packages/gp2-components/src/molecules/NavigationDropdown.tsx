import {
  activePrimaryStyles,
  casHeader,
  chevronDownIcon,
  chevronUpIcon,
  colour,
  colourWithAlpha,
  mediaBelow,
  NavigationLink,
  pixels,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { useEffect, useRef, useState } from 'react';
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
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(4),
  width: rem(80),
  height: remUnit(casHeader.gp2.height),
  margin: 0,
  padding: 0,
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
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: rem(16),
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
  padding: 0,
  listStyle: 'none',
  position: 'absolute',
  zIndex: 1,
  minWidth: '100%',
  whiteSpace: 'nowrap',
  backgroundColor: colour.background.primary,
  border: `1px solid ${colour.border.tertiary}`,
  boxShadow: `0 2px 6px 0 ${colourWithAlpha(colour.neutral[200], 0.34)}`,
  [mediaBelow.laptop]: {
    position: 'static',
    paddingLeft: rem(40),
    border: 'none',
    boxShadow: 'none',
    backgroundColor: 'unset',
  },
});

type NavigationDropdownProps = {
  readonly label: string;
  readonly icon: JSX.Element;
  readonly items: ReadonlyArray<{
    readonly label: string;
    readonly href: string;
  }>;
};

const NavigationDropdown: React.FC<NavigationDropdownProps> = ({
  label,
  icon,
  items,
}) => {
  const reference = useRef<HTMLDivElement>(null);
  const [menuShown, setMenuShown] = useState(false);
  const { pathname } = useLocation();
  const active = items.some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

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
  }, []);

  useEffect(() => {
    setMenuShown(false);
  }, [pathname]);

  return (
    <div css={containerStyles} ref={reference}>
      <button
        type="button"
        aria-expanded={menuShown}
        css={[buttonStyles, active && activePrimaryStyles]}
        onClick={() => setMenuShown(!menuShown)}
      >
        <span aria-hidden="true">{icon}</span>
        <span css={labelStyles}>
          {label}
          <span aria-hidden="true" css={chevronStyles}>
            {menuShown ? chevronUpIcon : chevronDownIcon}
          </span>
        </span>
      </button>
      {menuShown && (
        <ul css={menuStyles}>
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
