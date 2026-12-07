import { ComponentProps } from 'react';
import { layoutWithHeaderStyles, mainStyles } from '../layout';

import ProjectDetailHeader from '../organisms/ProjectDetailHeader';

type ProjectDetailPageProps = ComponentProps<typeof ProjectDetailHeader> & {
  children?: React.ReactNode;
};

const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  children,
  ...headerProps
}) => (
  <article css={layoutWithHeaderStyles}>
    <ProjectDetailHeader {...headerProps} />
    <main css={mainStyles}>{children}</main>
  </article>
);

export default ProjectDetailPage;
