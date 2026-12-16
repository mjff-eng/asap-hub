import { gp2 as gp2Model } from '@asap-hub/model';
import {
  Card,
  colour,
  MembersList,
  Paragraph,
  pixels,
  TabbedContent,
  utils,
} from '@asap-hub/react-components';
import { gp2 as gp2Routing } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { useState } from 'react';

type InterestGroupLeadersCardProps = Pick<
  gp2Model.InterestGroupResponse,
  'leaders' | 'active'
>;

const { rem } = pixels;

export const LEADERS_TRUNCATE_FROM = 8;
const ACTIVE_TAB_INDEX = 0;
const PAST_TAB_INDEX = 1;

const listStyles = css({ paddingTop: rem(24) });
const linkNameStyles = css({
  overflowWrap: 'anywhere',
  fontWeight: 'normal',
  color: colour.foreground.brand,
});

const hasLeftGroup = (leader: gp2Model.InterestGroupLeader) =>
  !!leader.inactiveSinceDate;

const mapLeader = ({
  userId,
  displayName,
  firstName,
  lastName,
  avatarUrl,
  role,
}: gp2Model.InterestGroupLeader) => ({
  id: userId,
  firstLine: displayName,
  secondLine: role,
  firstName,
  lastName,
  avatarUrl,
});

const InterestGroupLeadersCard: React.FC<InterestGroupLeadersCardProps> = ({
  leaders,
  active,
}) => {
  const [activeLeaders, pastLeaders] = utils.splitListBy(
    leaders,
    (leader) => active && !hasLeftGroup(leader),
  );
  const initialTabIndex = active ? ACTIVE_TAB_INDEX : PAST_TAB_INDEX;
  const [tabIndex, setTabIndex] = useState(initialTabIndex);
  const tabLeaders =
    tabIndex === ACTIVE_TAB_INDEX ? activeLeaders : pastLeaders;

  return (
    <Card>
      <TabbedContent
        title={`Leaders (${leaders.length})`}
        activeTabIndex={initialTabIndex}
        onTabChange={setTabIndex}
        tabs={[
          {
            tabTitle: `Active (${activeLeaders.length})`,
            items: activeLeaders,
            truncateFrom: LEADERS_TRUNCATE_FROM,
            empty: <Paragraph noMargin>No active leaders.</Paragraph>,
          },
          {
            tabTitle: `Past (${pastLeaders.length})`,
            items: pastLeaders,
            truncateFrom: LEADERS_TRUNCATE_FROM,
            empty: <Paragraph noMargin>No past leaders.</Paragraph>,
          },
        ]}
        getShowMoreText={(showMore) =>
          showMore
            ? 'View Less'
            : `View ${tabLeaders.length - LEADERS_TRUNCATE_FROM} More`
        }
      >
        {({ data }) => (
          <div css={listStyles}>
            <MembersList
              members={data.map(mapLeader)}
              userRoute={gp2Routing.users({}).user}
              overrideNameStyles={linkNameStyles}
            />
          </div>
        )}
      </TabbedContent>
    </Card>
  );
};

export default InterestGroupLeadersCard;
