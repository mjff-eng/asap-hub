import { pixels } from '@asap-hub/react-components';
import { css } from '@emotion/react';

const { rem } = pixels;

const styles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  svg: {
    width: rem(20),
    height: rem(20),
  },
});

type UserMenuIconProps = {
  readonly icon: JSX.Element;
};

const UserMenuIcon: React.FC<UserMenuIconProps> = ({ icon }) => (
  <span css={styles}>{icon}</span>
);

export default UserMenuIcon;
