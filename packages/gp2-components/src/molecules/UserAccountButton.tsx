import {
  Avatar,
  chevronRightIcon,
  colour,
  pixels,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';

const { rem, unitlessLineHeight } = pixels;

const buttonStyles = css({
  boxSizing: 'border-box',
  width: '100%',
  margin: 0,
  padding: rem(12),
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  border: 'none',
  borderRadius: rem(6),
  backgroundColor: 'unset',
  color: colour.foreground.primary,
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'background-color 100ms ease-in-out',
  ':hover, :focus': {
    backgroundColor: colour.background.tertiary,
  },
});

const textStyles = css({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(4),
});

const nameStyles = css({
  fontSize: rem(16),
  lineHeight: unitlessLineHeight(16, 24),
});

const descriptionStyles = css({
  fontSize: rem(14),
  lineHeight: unitlessLineHeight(14, 20),
  color: colour.foreground.secondary,
});

const chevronStyles = css({
  display: 'flex',
});

type UserAccountButtonProps = {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly avatarUrl?: string;
  readonly onClick: () => void;
};

const UserAccountButton: React.FC<UserAccountButtonProps> = ({
  firstName,
  lastName,
  avatarUrl,
  onClick,
}) => (
  <button type="button" css={buttonStyles} onClick={onClick}>
    <Avatar
      imageUrl={avatarUrl}
      firstName={firstName}
      lastName={lastName}
      overrideStyles={css({ width: rem(48) })}
    />
    <span css={textStyles}>
      <span css={nameStyles}>
        {[firstName, lastName].filter(Boolean).join(' ')}
      </span>
      <span css={descriptionStyles}>Profile, groups and projects</span>
    </span>
    <span aria-hidden="true" css={chevronStyles}>
      {chevronRightIcon}
    </span>
  </button>
);

export default UserAccountButton;
