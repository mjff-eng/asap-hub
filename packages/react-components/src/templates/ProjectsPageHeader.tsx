import { projects } from '@asap-hub/routing';

import { TabLink } from '../atoms';
import { colour } from '../colors';
import { TabNav } from '../molecules';
import {
  DiscoveryProjectIcon,
  ResourceProjectIcon,
  TraineeProjectIcon,
} from '../icons';
import PageHeader from './PageHeader';

export type ProjectsPageType = 'Discovery' | 'Resource' | 'Trainee';

type ProjectsPageHeaderProps = {
  page: ProjectsPageType;
};

const ProjectsPageHeader: React.FC<ProjectsPageHeaderProps> = ({ page }) => {
  const isDiscoveryActive = page === 'Discovery';
  const isResourceActive = page === 'Resource';
  const isTraineeActive = page === 'Trainee';

  return (
    <PageHeader
      width="content"
      title="Projects"
      description="Projects are targeted efforts that translate recommendations into action to advance the PD field. They address critical research needs, drive discovery, or produce shared resources, often with dedicated funding and support."
      nav={
        <TabNav>
          <TabLink
            href={projects.template + projects({}).discoveryProjects.template}
            Icon={() => (
              <DiscoveryProjectIcon
                color={
                  isDiscoveryActive ? colour.neutral[900] : colour.neutral[600]
                }
              />
            )}
          >
            Discovery Projects
          </TabLink>
          <TabLink
            href={projects.template + projects({}).resourceProjects.template}
            Icon={() => (
              <ResourceProjectIcon
                color={
                  isResourceActive ? colour.neutral[900] : colour.neutral[600]
                }
              />
            )}
          >
            Resource Projects
          </TabLink>
          <TabLink
            href={projects.template + projects({}).traineeProjects.template}
            Icon={() => (
              <TraineeProjectIcon
                color={
                  isTraineeActive ? colour.neutral[900] : colour.neutral[600]
                }
              />
            )}
          >
            Trainee Projects
          </TabLink>
        </TabNav>
      }
    />
  );
};

export default ProjectsPageHeader;
