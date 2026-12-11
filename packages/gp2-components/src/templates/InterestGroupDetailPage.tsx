import { gp2 as gp2Model } from '@asap-hub/model';
import { Subtitle, text } from '@asap-hub/react-components';
import { workingGroupsImage } from '../images';
import {
  detailHeaderStyles,
  layoutWithHeaderStyles,
  mainStyles,
} from '../layout';
import CardWithBackground from '../molecules/CardWithBackground';

type InterestGroupDetailPageProps = Pick<
  gp2Model.InterestGroupResponse,
  'title'
> & {
  children?: React.ReactNode;
};

const InterestGroupDetailPage: React.FC<InterestGroupDetailPageProps> = ({
  title,
  children,
}) => (
  <article css={layoutWithHeaderStyles}>
    <header css={detailHeaderStyles}>
      <CardWithBackground image={workingGroupsImage}>
        <Subtitle>Interest Group</Subtitle>
        <h2 css={text.headlineStyles[4]}>{title}</h2>
      </CardWithBackground>
    </header>
    <main css={mainStyles}>{children}</main>
  </article>
);

export default InterestGroupDetailPage;
