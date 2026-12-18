import { colour, NavigationLink, pixels } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import UserMenuIcon from './UserMenuIcon';

const { rem, unitlessLineHeight } = pixels;

const titleStyles = css({
  margin: 0,
  padding: `${rem(12)} ${rem(12)} ${rem(8)}`,
  fontSize: rem(14),
  fontWeight: 700,
  lineHeight: unitlessLineHeight(14, 20),
  color: colour.foreground.primary,
  textTransform: 'uppercase',
});

const listStyles = css({
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

// Keeps the icon on the first line when a long title wraps.
const itemStyles = css({
  a: {
    paddingTop: rem(12),
    paddingBottom: rem(12),
  },
  p: {
    alignItems: 'flex-start',
  },
});

type UserMenuSectionProps = {
  readonly title: string;
  readonly icon: JSX.Element;
  readonly items: ReadonlyArray<{
    readonly title: string;
    readonly href: string;
  }>;
};

const UserMenuSection: React.FC<UserMenuSectionProps> = ({
  title,
  icon,
  items,
}) => (
  <section>
    <h3 css={titleStyles}>{title}</h3>
    <ul css={listStyles}>
      {items.map(({ title: itemTitle, href }) => (
        <li key={href} css={itemStyles}>
          <NavigationLink href={href} icon={<UserMenuIcon icon={icon} />}>
            {itemTitle}
          </NavigationLink>
        </li>
      ))}
    </ul>
  </section>
);

export default UserMenuSection;
