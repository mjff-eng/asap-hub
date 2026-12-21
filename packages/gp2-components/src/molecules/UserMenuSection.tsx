import { dropdownColumnStyles, dropdownListStyles } from '../dropdown-styles';
import DropdownOption from './DropdownOption';
import DropdownSectionTitle from './DropdownSectionTitle';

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
  <section css={dropdownColumnStyles}>
    <DropdownSectionTitle>{title}</DropdownSectionTitle>
    <ul css={dropdownListStyles}>
      {items.map(({ title: itemTitle, href }) => (
        <li key={href}>
          <DropdownOption href={href} icon={icon}>
            {itemTitle}
          </DropdownOption>
        </li>
      ))}
    </ul>
  </section>
);

export default UserMenuSection;
