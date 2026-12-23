import {
  mediaBelow,
  NavigationLink as Link,
  pixels,
} from '@asap-hub/react-components';
import { useFlags } from '@asap-hub/react-context';
import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import { headerLinkStyles, headerMenuItemSlotStyles } from '../layout';
import DropdownOption from './DropdownOption';
import HeaderMenuItem from './HeaderMenuItem';

const { rem } = pixels;

const horizontalNavigationStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: rem(4),
  width: rem(80),
});

const desktopOnlyStyles = css({
  [mediaBelow.laptop]: {
    display: 'none',
  },
});

const mobileOnlyStyles = css({
  display: 'none',
  [mediaBelow.laptop]: {
    display: 'unset',
  },
});

const NavigationLink: React.FC<ComponentProps<typeof Link>> = ({
  icon,
  children,
  ...props
}) => {
  const { isEnabled } = useFlags();
  const isNewNavigation = isEnabled('GP2_INTEREST_GROUPS');

  return (
    <>
      {isNewNavigation ? (
        <span css={[desktopOnlyStyles, headerMenuItemSlotStyles]}>
          <HeaderMenuItem href={props.href}>{children}</HeaderMenuItem>
        </span>
      ) : (
        <span css={[headerLinkStyles, desktopOnlyStyles]}>
          <Link {...props} squareBorder>
            {icon ? (
              <span css={horizontalNavigationStyles}>
                {icon}
                {children}
              </span>
            ) : (
              children
            )}
          </Link>
        </span>
      )}
      <span css={mobileOnlyStyles}>
        {isNewNavigation ? (
          <DropdownOption href={props.href}>{children}</DropdownOption>
        ) : (
          <Link {...props} icon={icon} squareBorder>
            {children}
          </Link>
        )}
      </span>
    </>
  );
};

export default NavigationLink;
