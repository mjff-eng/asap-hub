import { gp2 as gp2Model } from '@asap-hub/model';
import {
  Card,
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

const listStyles = css({ paddingTop: rem(24) });
const nameStyles = css({ overflowWrap: 'anywhere' });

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

// A leader is past once they have left the group. When the group is
// inactive every leader is past, and the past tab opens first.
const InterestGroupLeadersCard: React.FC<InterestGroupLeadersCardProps> = ({
  leaders,
  active,
}) => {
  const [activeLeaders, pastLeaders] = utils.splitListBy(
    leaders,
    (leader) => active && !leader.inactiveSinceDate,
  );
  const initialTabIndex = active ? 0 : 1;
  const [tabIndex, setTabIndex] = useState(initialTabIndex);
  const tabLeaders = tabIndex === 0 ? activeLeaders : pastLeaders;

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
            empty: (
              <Paragraph accent="tertiary" noMargin>
                No active leaders.
              </Paragraph>
            ),
          },
          {
            tabTitle: `Past (${pastLeaders.length})`,
            items: pastLeaders,
            truncateFrom: LEADERS_TRUNCATE_FROM,
            empty: (
              <Paragraph accent="tertiary" noMargin>
                No past leaders.
              </Paragraph>
            ),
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
              overrideNameStyles={nameStyles}
            />
          </div>
        )}
      </TabbedContent>
    </Card>
  );
};

export default InterestGroupLeadersCard;
