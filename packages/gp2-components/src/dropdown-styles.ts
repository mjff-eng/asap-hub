import { colour, pixels } from '@asap-hub/react-components';
import { css } from '@emotion/react';

const { rem } = pixels;

export const dropdownColumnStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(12),
});

export const dropdownBodyStyles = css(dropdownColumnStyles, {
  boxSizing: 'border-box',
  padding: rem(16),
  backgroundColor: colour.background.secondary,
  border: `1px solid ${colour.border.button.secondary.hover}`,
  borderRadius: rem(4),
  boxShadow: `0 0 ${rem(16)} 0 ${colour.neutral['900-A12']}`,
});

export const dropdownListStyles = css(dropdownColumnStyles, {
  margin: 0,
  padding: 0,
  listStyle: 'none',
});
