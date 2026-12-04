import { css } from '@emotion/react';

import { rem } from '../pixels';
import { ExternalLink, PillList } from '../molecules';

const styles = css({
  flex: 1,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  columnGap: rem(12),
  marginBottom: rem(16),
});

type SharedResearchMetadataProps = {
  pills: string[];
  link?: string;
  small?: boolean;
};

const SharedResearchMetadata: React.FC<SharedResearchMetadataProps> = ({
  pills,
  link,
  small = true,
}) => (
  <div css={styles}>
    <PillList small={small} pills={pills} />
    {link ? <ExternalLink href={link} label="Access Output" noMargin /> : null}
  </div>
);

export default SharedResearchMetadata;
