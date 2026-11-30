import {
  AllowedChildren,
  headingLayoutStyles,
  headlineStyles,
  legacyMarginStyles,
} from '../text';

interface Headline3Props {
  readonly children: AllowedChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
}
const Headline3: React.FC<Headline3Props> = ({
  children,
  styleAsHeading = 4,
  id,
  legacyMargin = false,
}) => (
  <h3
    css={[
      headingLayoutStyles,
      headlineStyles[styleAsHeading],
      legacyMargin && legacyMarginStyles,
    ]}
    id={id}
  >
    {children}
  </h3>
);

export default Headline3;
