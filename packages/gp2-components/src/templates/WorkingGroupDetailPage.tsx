import { ComponentProps } from 'react';
import { layoutWithHeaderStyles, mainStyles } from '../layout';

import WorkingGroupDetailHeader from '../organisms/WorkingGroupDetailHeader';

type WorkingGroupDetailPageProps = ComponentProps<
  typeof WorkingGroupDetailHeader
> & {
  children?: React.ReactNode;
};

const WorkingGroupDetailPage: React.FC<WorkingGroupDetailPageProps> = ({
  children,
  ...headerProps
}) => (
  <article css={layoutWithHeaderStyles}>
    <WorkingGroupDetailHeader {...headerProps} />
    <main css={mainStyles}>{children}</main>
  </article>
);

export default WorkingGroupDetailPage;
