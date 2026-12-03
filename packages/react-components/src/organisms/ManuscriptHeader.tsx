import React from 'react';

import PageHeader from '../templates/PageHeader';
import FormBackButton from './FormBackButton';

type ManuscriptHeaderProps = {
  resubmitManuscript?: boolean;
  isEditMode?: boolean;
};

const ManuscriptHeader: React.FC<ManuscriptHeaderProps> = ({
  resubmitManuscript = false,
  isEditMode = false,
}) => {
  const title = isEditMode
    ? 'Edit Manuscript'
    : `Submit ${resubmitManuscript ? 'Revised' : 'New'} Manuscript`;

  const getDescription = () => {
    if (isEditMode) {
      return "Edit the details of this manuscript. It has already been submitted, so some fields may not be available. If you need to correct something that's blocked, contact your PM.";
    }
    if (resubmitManuscript) {
      return 'Resubmit your manuscript based on the last compliance report you received. All details below were duplicated from the previous manuscript.';
    }
    return 'Start a new manuscript to receive an itemized compliance report outlining action items for compliance with the ASAP Open Science Policy.';
  };

  return (
    <PageHeader
      width="content"
      titleStyleAsHeading={4}
      title={title}
      description={getDescription()}
      breadcrumbs={<FormBackButton />}
    />
  );
};

export default ManuscriptHeader;
