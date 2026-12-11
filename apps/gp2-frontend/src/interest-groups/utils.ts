import { InterestGroupCard } from '@asap-hub/gp2-components';
import { gp2 } from '@asap-hub/model';
import { ComponentProps } from 'react';

type InterestGroupCardProps = ComponentProps<typeof InterestGroupCard>;

export const toInterestGroupCardProps = ({
  id,
  title,
  shortDescription,
  active,
  tags,
  leaders,
  googleDrive,
}: gp2.InterestGroupResponse): InterestGroupCardProps => ({
  id,
  title,
  shortDescription,
  active,
  tags,
  leaders: leaders.map(
    ({
      userId,
      displayName,
      firstName,
      lastName,
      avatarUrl,
      inactiveSinceDate,
    }) => ({
      id: userId,
      displayName,
      firstName,
      lastName,
      avatarUrl,
      inactiveSinceDate,
    }),
  ),
  googleDrive,
});
