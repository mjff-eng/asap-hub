import { isValidElement } from 'react';
import { CSSObject } from '@emotion/react';

import {
  casFontFamily,
  casTextStyles,
  CasTextStyle,
} from './cas-tokens.generated';
import { remUnit, unitlessLineHeight } from './pixels';

export type TextChild = React.ReactText | boolean | null | undefined;
export type TextChildren = TextChild | ReadonlyArray<TextChild>;
export type AllowedElement = React.ReactElement<HTMLElement>;
export type AllowedChildren =
  | TextChildren
  | AllowedElement
  | ReadonlyArray<AllowedElement | AllowedChildren>;

const isTextChild = (child: unknown): child is TextChild =>
  child === null ||
  ['string', 'number', 'boolean', 'undefined'].includes(typeof child);

export const isTextChildren = (children: unknown): children is TextChildren => {
  if (isTextChild(children)) return true;
  if (Array.isArray(children))
    return children.every((child) => isTextChildren(child));
  return false;
};

export function assertIsTextChildren(
  children: unknown,
): asserts children is TextChildren {
  if (!isTextChildren(children)) {
    throw new Error(`Expected text children, got ${String(children)}`);
  }
}

const isAllowedElement = (child: unknown): child is AllowedElement => {
  if (
    typeof child === 'object' &&
    isValidElement(child) &&
    typeof child.type === 'string' &&
    ['i', 'em', 'b', 'strong', 'u'].includes(child.type.toLowerCase())
  )
    return true;
  return false;
};

export const isAllowedChildren = (
  children: unknown,
): children is AllowedChildren => {
  if (isTextChild(children)) return true;

  if (isAllowedElement(children)) {
    if (children.props.children) {
      return isAllowedChildren(children.props.children);
    }
    return true;
  }

  if (Array.isArray(children))
    return children.every(
      (child) => isAllowedChildren(child) || isAllowedElement(child),
    );
  return false;
};

const body = casTextStyles.body.regular;

export const fontStyles = {
  fontFamily: `${casFontFamily.body}, 'Roboto Slab', Calibri, Mukta, Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif`,
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'auto',

  // In rem so that it follows the browser font size setting (16px by default),
  // on <html> and on any element these styles are spread into, regardless of
  // the parent's font size. The rest of the UI, sized in em and rem, inherits it.
  fontSize: remUnit(body.fontSize),
  lineHeight: unitlessLineHeight(body.fontSize, body.lineHeight),
} as const;
export const captionStyles = {
  fontSize: remUnit(14),
};
export const captionRegularStyles = {
  fontFamily: `'Nunito Sans', ${fontStyles.fontFamily}`,
  ...captionStyles,
  lineHeight: unitlessLineHeight(14, 24),
} as const;

// Headings have no margin by default. legacyMarginStyles keeps the old
// 12px top and bottom margin for call sites that still rely on it.
export const headingLayoutStyles = {
  margin: 0,

  ':empty': {
    display: 'none',
  },
};

export const legacyMarginStyles = {
  marginTop: '12px',
  marginBottom: '12px',
};

export const layoutStyles = {
  marginTop: '12px',
  marginBottom: '12px',

  ':empty': {
    display: 'none',
  },
} as const;
export const textStyle = ({
  family,
  fontSize,
  lineHeight,
  fontWeight,
}: CasTextStyle): CSSObject => ({
  fontFamily: casFontFamily[family],
  fontSize: remUnit(fontSize),
  lineHeight: unitlessLineHeight(fontSize, lineHeight),
  fontWeight,
});

// Keyed by Figma text style: 2 to 6 are heading/2 to heading/6. Each heading
// component defaults to the style closest to its size before CAS (Elena,
// 22 Oct 2026); usages pass the style of their role (Elena, 23 Oct 2026).
export const headlineStyles = {
  2: textStyle(casTextStyles.heading[2].bold),
  3: textStyle(casTextStyles.heading[3].bold),
  4: textStyle(casTextStyles.heading[4].bold),
  5: textStyle(casTextStyles.heading[5].bold),
  6: textStyle(casTextStyles.heading[6].bold),
  'body/bold': {
    ...fontStyles,
    fontFamily: casFontFamily.body,
    fontWeight: casTextStyles.body.bold.fontWeight,
  } as CSSObject,
  'body/regular': {
    ...fontStyles,
    fontWeight: body.fontWeight,
  } as CSSObject,
  'body/medium': textStyle(casTextStyles.body.medium),
  'button/mid': textStyle(casTextStyles.button.mid),
  'button/small': textStyle(casTextStyles.button.small),
} as const;

export type AccentColorName =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'quaternary'
  | 'brand'
  | 'error'
  | 'warning'
  | 'success'
  | 'info'
  | 'disabled';
