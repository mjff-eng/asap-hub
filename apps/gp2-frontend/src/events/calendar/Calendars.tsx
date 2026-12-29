import { SubscribeToCalendarsPage } from '@asap-hub/gp2-components';
import { useFlags } from '@asap-hub/react-context';
import { gp2 } from '@asap-hub/routing';

import { useCalendars } from './state';

const Calendars: React.FC<Record<string, never>> = () => {
  const { items } = useCalendars();
  const showInterestGroups = useFlags().isEnabled('GP2_INTEREST_GROUPS');

  const workingGroupCalendars = items.flatMap((calendar) => {
    const [workingGroup] = calendar.workingGroups;
    return workingGroup
      ? [
          {
            ...calendar,
            href: gp2
              .workingGroups({})
              .workingGroup({ workingGroupId: workingGroup.id })
              .upcoming({}).$,
          },
        ]
      : [];
  });

  const interestGroupCalendars = items.flatMap((calendar) => {
    const [interestGroup] = calendar.interestGroups;
    return interestGroup
      ? [
          {
            ...calendar,
            href: gp2
              .interestGroups({})
              .interestGroup({ interestGroupId: interestGroup.id })
              .upcoming({}).$,
          },
        ]
      : [];
  });

  return (
    <SubscribeToCalendarsPage
      hubCalendar={items.find(({ gp2Calendar }) => gp2Calendar)}
      workingGroupCalendars={workingGroupCalendars}
      interestGroupCalendars={
        showInterestGroups ? interestGroupCalendars : undefined
      }
    />
  );
};

export default Calendars;
