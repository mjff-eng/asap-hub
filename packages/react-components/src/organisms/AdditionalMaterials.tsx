import { css } from '@emotion/react';

import { EventResponse } from '@asap-hub/model';
import { Card, Headline2, Headline3 } from '../atoms';
import { rem } from '../pixels';
import { mediaFrom } from '../layout';
import { colour } from '../colors';
import { ExternalLink } from '../molecules';

const orderList = css({
  listStyle: 'none',
  paddingLeft: 0,
  marginBottom: 0,
  '&> li + li': {
    borderTop: `1px solid ${colour.border.tertiary}`,
    marginTop: rem(12),
    paddingTop: rem(6),
    [mediaFrom.tablet]: {
      marginTop: '0',
      paddingTop: '0',
    },
  },
});

const listElement = css({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
});

type AdditionalMaterialsProps = {
  meetingMaterials: EventResponse['meetingMaterials'];
};
const AdditionalMaterials: React.FC<AdditionalMaterialsProps> = ({
  meetingMaterials,
}) =>
  meetingMaterials && meetingMaterials.length ? (
    <Card>
      <Headline2 styleAsHeading={5}>Additional meeting materials</Headline2>
      <ul css={orderList}>
        {meetingMaterials.map(({ title, url }, index) => (
          <li key={`material-${index}`} css={listElement}>
            <Headline3 legacyMargin styleAsHeading="body/bold">
              {title}
            </Headline3>
            <ExternalLink href={url} />
          </li>
        ))}
      </ul>
    </Card>
  ) : null;

export default AdditionalMaterials;
