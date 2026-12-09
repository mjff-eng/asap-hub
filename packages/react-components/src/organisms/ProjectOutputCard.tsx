import { Card } from '../atoms';
import { ProjectOutputBody } from '../molecules';
import type { ProjectOutput } from '../molecules';
import type { OriginProjectLocationState } from '../utils';

export type ProjectOutputCardProps = ProjectOutput & {
  showTags?: boolean;
  linkState?: OriginProjectLocationState;
};

const ProjectOutputCard: React.FC<ProjectOutputCardProps> = ({
  showTags = true,
  linkState,
  ...output
}) => (
  <Card accent={output.published ? 'default' : 'inactive'}>
    <ProjectOutputBody
      variant="card"
      showTags={showTags}
      linkState={linkState}
      {...output}
    />
  </Card>
);

export default ProjectOutputCard;
