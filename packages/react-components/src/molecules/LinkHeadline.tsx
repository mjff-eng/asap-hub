import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import {
  Anchor,
  Display,
  Headline2,
  Headline3,
  Headline4,
  Headline5,
  Headline6,
} from '../atoms';
import { styles } from '../atoms/Link';
import { colour } from '../colors';

export const hover = css({
  ':hover': {
    color: colour.foreground.brand,
  },
});

const headlineMap: Record<
  1 | 2 | 3 | 4 | 5 | 6,
  | typeof Display
  | typeof Headline2
  | typeof Headline3
  | typeof Headline4
  | typeof Headline5
  | typeof Headline6
> = {
  1: Display,
  2: Headline2,
  3: Headline3,
  4: Headline4,
  5: Headline5,
  6: Headline6,
};

export type LinkHeadlineProps = (
  | ComponentProps<typeof Display>
  | ComponentProps<typeof Headline2>
  | ComponentProps<typeof Headline3>
  | ComponentProps<typeof Headline4>
  | ComponentProps<typeof Headline5>
  | ComponentProps<typeof Headline6>
) &
  ComponentProps<typeof Anchor> & {
    level: keyof typeof headlineMap;
    /** @deprecated See legacyMargin on the heading atoms. */
    legacyMargin?: boolean;
  };

const LinkHeadline: React.FC<LinkHeadlineProps> = ({
  level,
  children,
  styleAsHeading,
  id,
  legacyMargin,
  ...anchorProps
}) => {
  const Heading = headlineMap[level];
  return (
    <Heading
      legacyMargin={legacyMargin}
      styleAsHeading={styleAsHeading}
      id={id}
    >
      <Anchor {...anchorProps} css={[styles, hover]}>
        {children}
      </Anchor>
    </Heading>
  );
};

export default LinkHeadline;
