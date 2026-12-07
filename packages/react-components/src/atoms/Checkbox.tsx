import { css, CSSObject } from '@emotion/react';
import { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { rem } from '../pixels';
import { colour } from '../colors';
import { noop } from '../utils';
import { minusIcon, tickIcon } from '../icons';

const markedStyles = (icon: React.ReactElement): CSSObject => ({
  borderColor: colour.background['brand-inverse'],
  backgroundColor: colour.background['brand-inverse'],
  '::before': {
    content: `url(data:image/svg+xml;utf8,${encodeURIComponent(
      renderToStaticMarkup(icon),
    )})`,
    display: 'flex',
    justifyContent: 'center',
    lineHeight: rem(24),
  },

  ':disabled': {
    borderColor: colour.border.disabled,
    backgroundColor: colour.background.disabled,
  },
  ':hover, :focus': {
    borderColor: colour.background['hover-brand-inverse'],
    backgroundColor: colour.background['hover-brand-inverse'],

    ':disabled': {
      borderColor: colour.border.disabled,
      backgroundColor: colour.background.disabled,
    },
  },
});

const checkboxStyles = css({
  flexShrink: 0,
  boxSizing: 'border-box',
  width: rem(24),
  height: rem(24),
  marginRight: rem(12),
  marginTop: rem(12),
  marginBottom: rem(12),

  appearance: 'none',
  outline: 'none',
  borderRadius: 0,
  borderStyle: 'solid',
  borderWidth: rem(1),
  borderColor: colour.border.tertiary,

  ':enabled:hover, :enabled:focus': {
    borderColor: colour.neutral[600],
  },

  ':checked': markedStyles(tickIcon),
  ':indeterminate': markedStyles(minusIcon),
});

interface CheckboxProps {
  readonly id?: string;
  readonly groupName: string;
  readonly enabled?: boolean;
  readonly checked?: boolean;
  readonly indeterminate?: boolean;
  readonly onSelect?: () => void;
}
const Checkbox: React.FC<CheckboxProps> = ({
  id,
  groupName,
  enabled = true,
  checked = false,
  indeterminate = false,
  onSelect = noop,
}) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      id={id}
      name={groupName}
      checked={checked}
      disabled={!enabled}
      onChange={() => onSelect()}
      css={checkboxStyles}
      type="checkbox"
    />
  );
};

export default Checkbox;
