import { colour } from '../colors';
import {
  AccentColorName,
  headlineStyles,
  layoutStyles,
  TextChildren,
} from '../text';

interface SubtitleProps {
  readonly children: TextChildren;
  readonly id?: string;
  readonly styleAsHeading?: keyof typeof headlineStyles;
  readonly bold?: boolean;
  readonly accent?: AccentColorName;
  /**
   * @deprecated Temporary flag that keeps the old 12px top and bottom
   * margin. Set the spacing in the parent (for example with gap) instead.
   */
  readonly legacyMargin?: boolean;
}
const Subtitle: React.FC<SubtitleProps> = ({
  children,
  styleAsHeading = 'body/bold',
  bold,
  id,
  accent,
  legacyMargin = false,
  ...props
}) => (
  <h5
    css={[
      legacyMargin ? layoutStyles : { margin: 0 },
      headlineStyles[styleAsHeading],
      bold ? { fontWeight: 'bold' } : null,
      accent ? { color: colour.foreground[accent] } : null,
    ]}
    id={id}
    {...props}
  >
    {children}
  </h5>
);

export default Subtitle;
