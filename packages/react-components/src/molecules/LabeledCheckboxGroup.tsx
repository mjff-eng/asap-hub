import React, { ComponentProps } from 'react';
import { css } from '@emotion/react';

import { rem } from '../pixels';
import { validationMessageStyles } from '../form';
import { CheckboxGroup } from '../organisms';
import { colour } from '../colors';

export type LabeledCheckboxGroupProps = (
  | ComponentProps<typeof CheckboxGroup>
  | { readonly children: React.ReactNode }
) & {
  readonly title?: string;
  readonly subtitle?: string;
  readonly description?: string;
  readonly validationMessage?: string;
};

const containerStyles = css({
  border: 'none',
  margin: 0,
  padding: 0,
});

const legendStyles = css({
  fontSize: rem(16),
  lineHeight: `${24 / 16}em`,
});
const subtitleStyles = css({
  paddingLeft: rem(6),
});

const descriptionStyles = css({
  display: 'inline-block',
  color: colour.foreground.tertiary,
  fontSize: rem(16),
  lineHeight: `${24 / 16}em`,
  marginBottom: rem(12),
});

export default function LabeledCheckboxGroup({
  title,
  subtitle,
  description,
  validationMessage,
  ...checkboxGroupProps
}: LabeledCheckboxGroupProps): ReturnType<React.FC> {
  return (
    <fieldset css={containerStyles}>
      {title || subtitle ? (
        <legend css={legendStyles}>
          <strong>{title}</strong>
          <span css={subtitleStyles}>{subtitle}</span>
        </legend>
      ) : null}
      {description ? <span css={descriptionStyles}>{description}</span> : null}
      {'children' in checkboxGroupProps ? (
        checkboxGroupProps.children
      ) : (
        <CheckboxGroup {...checkboxGroupProps} />
      )}
      {validationMessage && (
        <div css={validationMessageStyles}>{validationMessage}</div>
      )}
    </fieldset>
  );
}
