import { css } from '@emotion/react';
import { isEnabled } from '@asap-hub/flags';
import { analytics } from '@asap-hub/routing';
import { Button, TabLink } from '../atoms';
import TabNav from '../molecules/TabNav';
import {
  AwardsIcon,
  EngagementIcon,
  LeadershipIcon,
  OpenScienceIcon,
  OrgChartIcon,
  ProductivityIcon,
  TeamIcon,
  downloadIcon,
} from '../icons';
import PageHeader from './PageHeader';

type AnalyticsPageHeaderProps = {
  onExportAnalytics: () => void;
  children?: React.ReactNode;
};

const AnalyticsPageHeader: React.FC<AnalyticsPageHeaderProps> = ({
  onExportAnalytics,
}) => (
  <PageHeader
    title="Analytics"
    description="Explore dashboards related to CRN activities."
    actions={
      <Button
        onClick={onExportAnalytics}
        primary
        noMargin
        small
        overrideStyles={css({ whiteSpace: 'nowrap' })}
      >
        {downloadIcon} Multiple XLSX
      </Button>
    }
    nav={
      <TabNav>
        <TabLink
          href={analytics({}).productivity({}).$}
          Icon={ProductivityIcon}
        >
          Resource & Data Sharing
        </TabLink>
        <TabLink href={analytics({}).collaboration({}).$} Icon={TeamIcon}>
          Collaboration
        </TabLink>
        <TabLink
          href={analytics({}).leadership({}).$}
          Icon={isEnabled('AWARDS_TAB') ? OrgChartIcon : LeadershipIcon}
        >
          Leadership & Membership
        </TabLink>
        {isEnabled('AWARDS_TAB') && (
          <TabLink href={analytics({}).awards({}).$} Icon={AwardsIcon}>
            Awards
          </TabLink>
        )}
        <TabLink href={analytics({}).engagement({}).$} Icon={EngagementIcon}>
          Engagement
        </TabLink>
        <TabLink href={analytics({}).openScience({}).$} Icon={OpenScienceIcon}>
          Open Science
        </TabLink>
      </TabNav>
    }
  />
);

export default AnalyticsPageHeader;
