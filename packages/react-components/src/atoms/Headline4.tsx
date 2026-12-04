import {
  AllowedChildren,
  headingLayoutStyles,
  headlineStyles,
  legacyMarginStyles,
} from '../text';

interface Headline4Props {
  readonly children: AllowedChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
}
const Headline4: React.FC<Headline4Props> = ({
  children,
  styleAsHeading = 6,
  id,
  legacyMargin = false,
}) => (
  <h4
    css={[
      headingLayoutStyles,
      headlineStyles[styleAsHeading],
      legacyMargin && legacyMarginStyles,
    ]}
    id={id}
  >
    {children}
  </h4>
);

export default Headline4;
