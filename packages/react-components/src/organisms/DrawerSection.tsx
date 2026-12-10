import { css } from '@emotion/react';
import { ReactNode } from 'react';

import { Headline3 } from '../atoms';
import { colour } from '../colors';
import { rem } from '../pixels';

const styles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(24),
  padding: `${rem(24)} 0`,
  '& + &': {
    borderTop: `1px solid ${colour.border.secondary}`,
  },
});

type DrawerSectionProps = {
  readonly title?: string;
  readonly children: ReactNode;
};

const DrawerSection: React.FC<DrawerSectionProps> = ({ title, children }) => (
  <section css={styles}>
    {title && <Headline3 styleAsHeading={5}>{title}</Headline3>}
    {children}
  </section>
);

export default DrawerSection;
