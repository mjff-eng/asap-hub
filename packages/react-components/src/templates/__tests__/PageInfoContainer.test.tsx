import '@emotion/jest';
import { render } from '@testing-library/react';

import PageInfoContainer from '../PageInfoContainer';

it('renders children', () => {
  const { getByText } = render(
    <PageInfoContainer>Test Content</PageInfoContainer>,
  );
  expect(getByText('Test Content')).toBeVisible();
});

it('renders without navigation', () => {
  const { container } = render(
    <PageInfoContainer>Test Content</PageInfoContainer>,
  );
  expect(container.querySelector('div > div > div')).toBeInTheDocument();
});

it('renders with navigation', () => {
  const { getByText, getByRole } = render(
    <PageInfoContainer nav={<nav>Navigation Content</nav>}>
      Test Content
    </PageInfoContainer>,
  );
  expect(getByText('Test Content')).toBeVisible();
  expect(getByRole('navigation')).toBeInTheDocument();
  expect(getByText('Navigation Content')).toBeVisible();
});

it('renders breadcrumbs before the children when provided', () => {
  const { container, getByText } = render(
    <PageInfoContainer breadcrumbs={<span>Breadcrumb Content</span>}>
      <span>Test Content</span>
    </PageInfoContainer>,
  );
  expect(getByText('Breadcrumb Content')).toBeVisible();
  expect(container.textContent).toBe('Breadcrumb ContentTest Content');
});

it('does not render a breadcrumbs container when none is provided', () => {
  const { queryByText } = render(
    <PageInfoContainer>Test Content</PageInfoContainer>,
  );
  expect(queryByText('Breadcrumb Content')).not.toBeInTheDocument();
});

it('applies container styles', () => {
  const { container } = render(
    <PageInfoContainer>Test Content</PageInfoContainer>,
  );
  const outerDiv = container.firstChild as HTMLElement;
  const styles = window.getComputedStyle(outerDiv);

  // PageConstraints applies display: flex
  expect(styles.display).toBe('flex');
});

it('has 24px above and below the content at every breakpoint', () => {
  const { container } = render(
    <PageInfoContainer>Test Content</PageInfoContainer>,
  );
  const outerDiv = container.firstChild;
  expect(outerDiv).toHaveStyleRule('padding-top', '1.5rem');
  expect(outerDiv).toHaveStyleRule('padding-bottom', '1.5rem');
  expect(outerDiv).not.toHaveStyleRule('padding-top', expect.anything(), {
    media: '(min-width: 64.0625em)',
  });
  expect(outerDiv).not.toHaveStyleRule('padding-bottom', expect.anything(), {
    media: '(min-width: 64.0625em)',
  });
});

it('has no space below the navigation', () => {
  const { container } = render(
    <PageInfoContainer nav={<nav>Nav</nav>}>Test Content</PageInfoContainer>,
  );
  const outerDiv = container.firstChild;
  expect(outerDiv).toHaveStyleRule('padding-top', '1.5rem');
  expect(outerDiv).not.toHaveStyleRule('padding-bottom', expect.anything());
});

it('does not render a navigation container without navigation', () => {
  const { getByText } = render(
    <PageInfoContainer>Test Content</PageInfoContainer>,
  );
  expect(getByText('Test Content').childElementCount).toBe(0);
});

it('has 32px between the breadcrumbs and the content', () => {
  const { getByText } = render(
    <PageInfoContainer breadcrumbs={<span>Breadcrumbs</span>}>
      Test Content
    </PageInfoContainer>,
  );
  expect(getByText('Breadcrumbs').parentElement).toHaveStyleRule(
    'padding-bottom',
    '2rem',
  );
});

it('has 32px between the content and the navigation', () => {
  const { getByRole } = render(
    <PageInfoContainer nav={<nav>Nav</nav>}>Test Content</PageInfoContainer>,
  );
  expect(getByRole('navigation').parentElement).toHaveStyleRule(
    'margin-top',
    '2rem',
  );
});
