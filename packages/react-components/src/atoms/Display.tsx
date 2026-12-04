import {
  headingLayoutStyles,
  headlineStyles,
  legacyMarginStyles,
  AllowedChildren,
} from '../text';

interface DisplayProps {
  readonly children: AllowedChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
}
const Display: React.FC<DisplayProps> = ({
  children,
  styleAsHeading = 2,
  id,
  legacyMargin = false,
}) => (
  <h1
    css={[
      headingLayoutStyles,
      headlineStyles[styleAsHeading],
      legacyMargin && legacyMarginStyles,
    ]}
    id={id}
  >
    {children}
  </h1>
);

export default Display;
