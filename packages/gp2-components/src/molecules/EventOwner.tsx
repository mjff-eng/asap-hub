import { gp2 as gp2Model } from '@asap-hub/model';
import {
  InterestGroupsIcon,
  Link,
  Paragraph,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { ComponentProps } from 'react';
import { projectIcon, usersIcon, workingGroupIcon } from '../icons';
import IconWithLabel from './IconWithLabel';

const { interestGroups, projects, workingGroups } = gp2Routing;

const interestGroupIcon = <InterestGroupsIcon />;

type EventOwnerProps = Pick<
  gp2Model.EventResponse,
  'project' | 'workingGroup' | 'interestGroup'
>;
const getProperties = ({
  project,
  workingGroup,
  interestGroup,
}: EventOwnerProps): {
  title: string;
} & Partial<Pick<ComponentProps<typeof Link>, 'href'>> &
  Pick<ComponentProps<typeof IconWithLabel>, 'icon'> => {
  if (workingGroup) {
    return {
      ...workingGroup,
      href: workingGroups({}).workingGroup({
        workingGroupId: workingGroup.id,
      }).$,
      icon: workingGroupIcon,
    };
  }
  if (interestGroup) {
    return {
      ...interestGroup,
      href: interestGroups({}).interestGroup({
        interestGroupId: interestGroup.id,
      }).$,
      icon: interestGroupIcon,
    };
  }
  return project
    ? {
        ...project,
        href: projects({}).project({ projectId: project.id }).$,
        icon: projectIcon,
      }
    : {
        title: 'GP2 Hub',
        icon: usersIcon,
      };
};

export const getCalendarOwner = ({
  calendar,
  ...owner
}: EventOwnerProps & Pick<gp2Model.EventResponse, 'calendar'>) => {
  const { title, href, icon } = getProperties(owner);
  return { name: href ? title : calendar.name, href, icon };
};

export const isCalendarOwnerActive = ({
  project,
  workingGroup,
  interestGroup,
}: EventOwnerProps) =>
  !!workingGroup || !!interestGroup || project?.status !== 'Completed';

const EventOwner: React.FC<EventOwnerProps> = ({
  project,
  workingGroup,
  interestGroup,
}) => {
  const { title, href, icon } = getProperties({
    project,
    workingGroup,
    interestGroup,
  });

  return (
    <IconWithLabel noMargin icon={icon}>
      {href ? (
        <Link href={href}>{title}</Link>
      ) : (
        <Paragraph noMargin accent="tertiary">
          {title}
        </Paragraph>
      )}
    </IconWithLabel>
  );
};

export default EventOwner;
