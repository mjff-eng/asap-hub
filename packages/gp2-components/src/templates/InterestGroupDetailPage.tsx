import {
  pageContainerStyles,
  pageContentPaddingBottomStyles,
  Toast,
} from '@asap-hub/react-components';
import { ComponentProps } from 'react';
import { mainStyles } from '../layout';
import InterestGroupDetailHeader from '../organisms/InterestGroupDetailHeader';

type InterestGroupDetailPageProps = ComponentProps<
  typeof InterestGroupDetailHeader
> & {
  children?: React.ReactNode;
};

// The banner and the header sit flush under the navigation and span the
// page; the content under them takes the GP2 page grid.
const InterestGroupDetailPage: React.FC<InterestGroupDetailPageProps> = ({
  children,
  ...headerProps
}) => (
  <article css={pageContentPaddingBottomStyles}>
    {!headerProps.active && (
      <Toast accent="warning">
        This group is inactive and might not have all content available.
      </Toast>
    )}
    <InterestGroupDetailHeader {...headerProps} />
    <main css={[pageContainerStyles.gp2, mainStyles]}>{children}</main>
  </article>
);

export default InterestGroupDetailPage;
