import { gp2 as gp2Model } from '@asap-hub/model';
import { gp2 as gp2Routes } from '@asap-hub/routing';
import {
  Accordion,
  Button,
  Card,
  DashboardUpcomingEvents,
  EventCard,
  Headline2,
  LabIcon,
  WorkingGroupsIcon,
  Link,
  Paragraph,
  pixels,
  RemindersCard,
  PastEventsDashboardCard,
  RecentSharedOutputs,
  NewsCard,
  colour,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { ComponentProps, ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ArticleIcon } from '../icons';
import { mobileQuery } from '../layout';
import GuideDescription from '../molecules/GuideDescription';
import InfoCard from '../molecules/InfoCard';
import { DashboardUserCard } from '../organisms';
import { getIconForDocumentType } from '../utils';

const { rem } = pixels;
const sectionHeaderStyles = css({
  display: 'grid',
  rowGap: rem(16),
});

const SectionHeader: React.FC<{ title: string; children: ReactNode }> = ({
  title,
  children,
}) => (
  <div css={sectionHeaderStyles}>
    <Headline2 styleAsHeading={5}>{title}</Headline2>
    <Paragraph accent="tertiary" noMargin>
      {children}
    </Paragraph>
  </div>
);

const eventsHeaderStyles = css({
  paddingBottom: rem(24),
});

// The button has no margin of its own: 24px above it and none below, so the
// page sets the space to the next section.
const viewAllStyles = css({
  margin: `${rem(24)} 0 0`,
  textAlign: 'center',
});

const columnContainer = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
});

const tutorialsCardStyles = css({ padding: `0 ${rem(24)}` });

const contentCardsStyles = css({
  display: 'flex',
  gap: rem(24),
  width: '100%',
  justifyContent: 'center',
  justifyItems: 'center',
  marginTop: rem(24),
  [mobileQuery]: {
    flexDirection: 'column',
  },
});

const usersCardsStyles = css({
  display: 'flex',
  gap: rem(15),
  width: '100%',
  justifyContent: 'center',
  justifyItems: 'center',
  marginTop: rem(24),
  [mobileQuery]: {
    flexDirection: 'column',
  },
});

type DashboardPageBodyProps = {
  canPublish: boolean;
  news: gp2Model.ListNewsResponse;
  latestStats: gp2Model.StatsDataObject;
  totalOfUpcomingEvents: number;
  totalOfPastEvents: number;
  announcements: ComponentProps<typeof RemindersCard>['reminders'];
  reminders: ComponentProps<typeof RemindersCard>['reminders'];
  upcomingEvents: ComponentProps<typeof EventCard>[];
  pastEvents: ComponentProps<typeof PastEventsDashboardCard>['events'];
  guides?: gp2Model.GuideDataObject[];
  recentOutputs: gp2Model.OutputBaseResponse[];
  totalOutputs: number;
  latestUsers: gp2Model.UserResponse[];
};

const DashboardPageBody: React.FC<DashboardPageBodyProps> = ({
  canPublish,
  news,
  latestStats,
  totalOfUpcomingEvents,
  totalOfPastEvents,
  announcements,
  reminders,
  upcomingEvents,
  pastEvents,
  guides,
  latestUsers,
  recentOutputs,
  totalOutputs,
}) => {
  const navigate = useNavigate();
  const latestNews = news.items[0];
  return (
    <>
      {announcements.length > 0 ? (
        <div css={columnContainer}>
          <SectionHeader title="Announcements">
            Latest admin announcements.
          </SectionHeader>
          <div css={contentCardsStyles}>
            <RemindersCard limit={3} reminders={announcements} canPublish />
          </div>
        </div>
      ) : null}

      <div css={columnContainer}>
        <SectionHeader title="Reminders">
          Latest reminders about published outputs and upcoming events.
        </SectionHeader>
        <div css={contentCardsStyles}>
          <RemindersCard
            limit={3}
            reminders={reminders}
            canPublish={canPublish}
          />
        </div>
      </div>
      <div css={columnContainer}>
        <SectionHeader title="GP2 Hub Stats">
          Here are the latest stats from the GP2 Hub.
        </SectionHeader>
        <div css={contentCardsStyles}>
          <InfoCard
            icon={<LabIcon color={colour.neutral[900]} size={40} />}
            title="Samples Processed & Shared"
            total={latestStats.sampleCount}
          />
          <InfoCard
            icon={
              <WorkingGroupsIcon
                color={colour.neutral[900]}
                width={40}
                height={40}
              />
            }
            title="Cohorts Pledged"
            total={latestStats.cohortCount}
          />
          <InfoCard
            icon={<ArticleIcon color={colour.neutral[900]} size={40} />}
            title="Research Articles"
            total={latestStats.articleCount}
          />
        </div>
      </div>
      {guides && (
        <div css={columnContainer}>
          <SectionHeader title="Tools and Tutorials">
            Here are some quick links to GP2 Hub resources.
          </SectionHeader>
          <div css={contentCardsStyles}>
            <Card padding={false}>
              <div css={tutorialsCardStyles}>
                <Accordion
                  items={guides.map((guide: gp2Model.GuideDataObject) => ({
                    title: guide.title,
                    icon: (
                      <img
                        src={guide.icon}
                        alt={guide.title}
                        style={{ verticalAlign: 'middle' }}
                      />
                    ),
                    description: (
                      <GuideDescription blocks={guide.description} />
                    ),
                  }))}
                />
              </div>
            </Card>
          </div>
        </div>
      )}
      <div css={columnContainer}>
        <div css={eventsHeaderStyles}>
          <SectionHeader title="Upcoming Events">
            Here are some of the upcoming GP2 Hub events.
          </SectionHeader>
        </div>
        <DashboardUpcomingEvents upcomingEvents={upcomingEvents} />
        {totalOfUpcomingEvents > 3 && (
          <p css={viewAllStyles}>
            <Button
              noMargin
              data-testid="view-upcoming-events"
              onClick={() => navigate(gp2Routes.events({}).upcoming({}).$)}
            >
              View All
            </Button>
          </p>
        )}
      </div>
      <div css={columnContainer}>
        <div css={eventsHeaderStyles}>
          <SectionHeader title="Past Events">
            Explore previous events and learn about what was discussed.
          </SectionHeader>
        </div>
        <PastEventsDashboardCard events={pastEvents} />
        {totalOfPastEvents > 3 && (
          <p css={viewAllStyles}>
            <Button
              noMargin
              data-testid="view-past-events"
              onClick={() => navigate(gp2Routes.events({}).past({}).$)}
            >
              View All
            </Button>
          </p>
        )}
      </div>
      <div>
        <div css={eventsHeaderStyles}>
          <SectionHeader title="Recent Outputs">
            Explore the latest outputs and learn more about them.
          </SectionHeader>
        </div>
        <RecentSharedOutputs<gp2Model.OutputResponse['relatedOutputs']>
          outputs={recentOutputs}
          getIconForDocumentType={getIconForDocumentType}
          getSharedOutputHref={(id: string) =>
            gp2Routes.outputs({}).output({ outputId: id }).$
          }
          tableTitles={['Output', 'Type of Output', 'Date']}
        />
        {totalOutputs > 5 && (
          <p css={viewAllStyles}>
            <Button
              noMargin
              data-testid="view-outputs"
              onClick={() => navigate(gp2Routes.outputs({}).$)}
            >
              View All
            </Button>
          </p>
        )}
      </div>
      <div css={columnContainer}>
        <SectionHeader title="Latest Users">
          Explore and learn more about the latest users on the hub.
        </SectionHeader>
        <div css={usersCardsStyles}>
          {latestUsers?.map((user) => (
            <DashboardUserCard
              user={user}
              key={`${user.id}-${user.displayName}`}
            />
          ))}
        </div>

        <p css={viewAllStyles}>
          <Button
            noMargin
            data-testid="view-users"
            onClick={() => navigate(gp2Routes.users({}).$)}
          >
            View All
          </Button>
        </p>
      </div>
      {latestNews ? (
        <div css={columnContainer}>
          <SectionHeader title="Latest News">
            Here is the latest GP2 news.
          </SectionHeader>
          <div css={[contentCardsStyles, columnContainer, { gap: rem(32) }]}>
            <NewsCard {...latestNews} key={latestNews.id} type="News" />
            <Link buttonStyle noMargin href={gp2Routes.newsList({}).$}>
              View All
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
};
export default DashboardPageBody;
