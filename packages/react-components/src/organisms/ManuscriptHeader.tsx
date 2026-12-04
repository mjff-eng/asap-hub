import React from 'react';
import { css } from '@emotion/react';

import { Display, Paragraph } from '../atoms';
import { rem } from '../pixels';
import { colour } from '../colors';
import { contentWidthStyles, pageMarginStyles } from '../layout';
import FormBackButton from './FormBackButton';

const headerStyles = css(pageMarginStyles.crn, {
  paddingTop: rem(12),
  paddingBottom: rem(60),
  background: colour.background.primary,
  boxShadow: `0 2px 4px -2px ${colour.neutral[100]}`,
  marginBottom: rem(30),
  display: 'flex',
  justifyContent: 'center',
});

const contentStyles = css(contentWidthStyles, {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
});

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
    <header css={headerStyles}>
      <div css={contentStyles}>
        <FormBackButton />
        <Display styleAsHeading={4}>{title}</Display>
        <div>
          <Paragraph noMargin accent="tertiary">
            {getDescription()}
          </Paragraph>
        </div>
      </div>
    </header>
  );
};

export default ManuscriptHeader;
