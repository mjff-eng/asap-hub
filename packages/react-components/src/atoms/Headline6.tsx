import {
  AllowedChildren,
  headingLayoutStyles,
  headlineStyles,
  legacyMarginStyles,
} from '../text';

interface Headline6Props {
  readonly children: AllowedChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
}
const Headline6: React.FC<Headline6Props> = ({
  children,
  styleAsHeading = 'body/regular',
  id,
  legacyMargin = false,
}) => (
  <h6
    css={[
      headingLayoutStyles,
      headlineStyles[styleAsHeading],
      legacyMargin && legacyMarginStyles,
    ]}
    id={id}
  >
    {children}
  </h6>
);

export default Headline6;
