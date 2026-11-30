import {
  AllowedChildren,
  headingLayoutStyles,
  headlineStyles,
  legacyMarginStyles,
} from '../text';

interface Headline5Props {
  readonly children: AllowedChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
}
const Headline5: React.FC<Headline5Props> = ({
  children,
  styleAsHeading = 'body/bold',
  id,
  legacyMargin = false,
}) => (
  <h5
    css={[
      headingLayoutStyles,
      headlineStyles[styleAsHeading],
      legacyMargin && legacyMarginStyles,
    ]}
    id={id}
  >
    {children}
  </h5>
);

export default Headline5;
