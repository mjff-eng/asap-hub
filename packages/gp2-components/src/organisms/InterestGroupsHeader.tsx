import {
  Button,
  Drawer,
  mediaBelow,
  Paragraph,
  text,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { useState } from 'react';
import { workingGroupsImage } from '../images';
import PageBanner from './PageBanner';

const learnMoreStyles = css(text.headlineStyles['body/bold'], {
  display: 'block',
  [mediaBelow.tablet]: {
    display: 'inline',
  },
});

const InterestGroupsHeader: React.FC = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <PageBanner image={workingGroupsImage} title="Interest Groups">
        <Paragraph accent="tertiary">
          Interest groups provide additional avenues for discussions regarding
          key focus areas and developing ideas for projects.{' '}
          <Button
            linkStyle
            overrideStyles={learnMoreStyles}
            onClick={() => setOpen(true)}
          >
            Learn more
          </Button>
        </Paragraph>
      </PageBanner>
      <Drawer
        open={open}
        variant="sheet"
        label="Learn more"
        onClose={close}
        action={{ label: 'Close', onClick: close }}
      >
        <Paragraph noMargin>
          GP2 Interest Groups provide a forum for intellectual exchange on
          topics adjacent to GP2&apos;s core objectives. While non-operational,
          these groups foster discussion and idea generation, helping to shape
          future research endeavours within the organisation.
        </Paragraph>
      </Drawer>
    </>
  );
};

export default InterestGroupsHeader;
