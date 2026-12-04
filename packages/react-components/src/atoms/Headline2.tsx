import { SerializedStyles } from '@emotion/serialize';
import {
  AllowedChildren,
  headingLayoutStyles,
  headlineStyles,
  legacyMarginStyles,
} from '../text';

interface Headline2Props {
  readonly children: AllowedChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
  readonly overrideStyles?: SerializedStyles;
}
const Headline2: React.FC<Headline2Props> = ({
  children,
  styleAsHeading = 3,
  id,
  legacyMargin = false,
  overrideStyles,
}) => (
  <h2
    css={[
      headingLayoutStyles,
      headlineStyles[styleAsHeading],
      legacyMargin && legacyMarginStyles,
      overrideStyles,
    ]}
    id={id}
  >
    {children}
  </h2>
);

export default Headline2;
