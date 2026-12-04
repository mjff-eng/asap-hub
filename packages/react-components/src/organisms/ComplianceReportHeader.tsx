import React from 'react';
import { dashboard } from '@asap-hub/routing';

import { Breadcrumbs, BreadcrumbItem } from '../molecules';
import PageHeader from '../templates/PageHeader';

const title = 'Share a Compliance Report';

type ComplianceReportHeaderProps = {
  breadcrumbs?: ReadonlyArray<BreadcrumbItem>;
};

const ComplianceReportHeader: React.FC<ComplianceReportHeaderProps> = ({
  breadcrumbs = [],
}) => (
  <PageHeader
    width="content"
    titleStyleAsHeading={4}
    title={title}
    description="Share the compliance report associated with this manuscript."
    breadcrumbs={
      breadcrumbs.length > 0 && (
        <Breadcrumbs
          homeHref={dashboard({}).$}
          items={[...breadcrumbs, { label: title }]}
        />
      )
    }
  />
);

export default ComplianceReportHeader;
