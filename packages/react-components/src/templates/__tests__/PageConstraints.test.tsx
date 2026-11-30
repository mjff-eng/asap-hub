import '@emotion/jest';
import { ThemeProvider } from '@emotion/react';
import { render } from '@testing-library/react';

import { pageContainerStyles, pageContentContainerStyles } from '../../layout';
import PageConstraints from '../PageConstraints';

it('renders children', () => {
  const { getByText } = render(<PageConstraints>Test Content</PageConstraints>);
  expect(getByText('Test Content')).toBeVisible();
});

it('renders as div by default', () => {
  const { container } = render(<PageConstraints>Test Content</PageConstraints>);
  expect(container.firstChild?.nodeName).toBe('DIV');
});

it('renders as specified element', () => {
  const { container } = render(
    <PageConstraints as="header">Test Content</PageConstraints>,
  );
  expect(container.firstChild?.nodeName).toBe('HEADER');
});

it('renders as main element', () => {
  const { container } = render(
    <PageConstraints as="main">Test Content</PageConstraints>,
  );
  expect(container.firstChild?.nodeName).toBe('MAIN');
});

it('renders as article element', () => {
  const { container } = render(
    <PageConstraints as="article">Test Content</PageConstraints>,
  );
  expect(container.firstChild?.nodeName).toBe('ARTICLE');
});

it('applies container styles by default', () => {
  const { container } = render(<PageConstraints>Test Content</PageConstraints>);
  const element = container.firstChild as HTMLElement;
  const styles = window.getComputedStyle(element);
  expect(styles.display).toBe('flex');
  expect(styles.flexFlow).toBe('column');
});

it('wraps content in constrained container div', () => {
  const { container, getByText } = render(
    <PageConstraints>Test Content</PageConstraints>,
  );
  const innerDiv = container.querySelector('div > div') as HTMLElement;
  expect(innerDiv).toBeInTheDocument();
  expect(innerDiv).toContainElement(getByText('Test Content'));
});

it('gives the content the CRN page grid margins and max width', () => {
  const { getByText } = render(<PageConstraints>Test Content</PageConstraints>);
  const innerDiv = getByText('Test Content');
  expect(innerDiv).toHaveStyleRule('padding-left', '1.5rem');
  expect(innerDiv).toHaveStyleRule('padding-left', '4.25rem', {
    media: '(min-width: 64.0625em)',
  });
  // 888px content plus 68px margins on each side
  expect(innerDiv).toHaveStyleRule('max-width', '64rem', {
    media: '(min-width: 64.0625em)',
  });
});

it('caps the content at 900px when the width is content', () => {
  const { getByText } = render(
    <PageConstraints width="content">Test Content</PageConstraints>,
  );
  // 900px content plus 76px margins on each side
  expect(getByText('Test Content')).toHaveStyleRule('max-width', '65.75rem', {
    media: '(min-width: 80.0625em)',
  });
});

it('uses the page grid of the theme when it sets one', () => {
  const { getByText } = render(
    <ThemeProvider
      theme={{
        components: {
          PageConstraints: {
            containerStyles: pageContainerStyles.gp2,
            contentStyles: pageContentContainerStyles.gp2,
          },
        },
      }}
    >
      <PageConstraints>Container</PageConstraints>
      <PageConstraints width="content">Content</PageConstraints>
    </ThemeProvider>,
  );
  // 900px content plus 56px margins on each side
  expect(getByText('Container')).toHaveStyleRule('max-width', '63.25rem', {
    media: '(min-width: 40.0625em)',
  });
  expect(getByText('Content')).toHaveStyleRule('max-width', '63.25rem', {
    media: '(min-width: 40.0625em)',
  });
  expect(getByText('Container')).not.toHaveStyleRule('max-width', '64rem', {
    media: '(min-width: 64.0625em)',
  });
});

describe('vertical padding', () => {
  const tablet = { media: '(min-width: 40.0625em)' };
  const laptop = { media: '(min-width: 64.0625em)' };

  it('follows the page content spacing at each breakpoint', () => {
    const { container } = render(
      <PageConstraints>Test Content</PageConstraints>,
    );
    const element = container.firstChild;
    expect(element).toHaveStyleRule('padding-top', '2.5rem');
    expect(element).toHaveStyleRule('padding-bottom', '2.5rem');
    expect(element).toHaveStyleRule('padding-top', '3rem', tablet);
    expect(element).toHaveStyleRule('padding-bottom', '3rem', tablet);
    expect(element).toHaveStyleRule('padding-top', '4rem', laptop);
    expect(element).toHaveStyleRule('padding-bottom', '4rem', laptop);
  });

  it('has no top padding at any breakpoint with noPaddingTop', () => {
    const { container } = render(
      <PageConstraints noPaddingTop>Test Content</PageConstraints>,
    );
    const element = container.firstChild;
    expect(element).not.toHaveStyleRule('padding-top', expect.anything());
    expect(element).not.toHaveStyleRule(
      'padding-top',
      expect.anything(),
      laptop,
    );
    expect(element).toHaveStyleRule('padding-bottom', '4rem', laptop);
  });

  it('has the 24px of a page header above a nav at every breakpoint', () => {
    const { container, getByText } = render(
      <PageConstraints nav={<nav>Back</nav>}>Test Content</PageConstraints>,
    );
    const element = container.firstChild;
    expect(element).toHaveStyleRule('padding-top', '1.5rem');
    expect(element).not.toHaveStyleRule(
      'padding-top',
      expect.anything(),
      tablet,
    );
    expect(element).not.toHaveStyleRule(
      'padding-top',
      expect.anything(),
      laptop,
    );
    expect(element).toHaveStyleRule('padding-bottom', '4rem', laptop);
    expect(getByText('Back').parentElement).toHaveStyleRule(
      'margin-bottom',
      '2rem',
    );
  });

  it('renders the nav before the content', () => {
    const { container } = render(
      <PageConstraints nav={<nav>Back</nav>}>Test Content</PageConstraints>,
    );
    expect(container.textContent).toBe('BackTest Content');
  });

  it('has no bottom padding at any breakpoint with noPaddingBottom', () => {
    const { container } = render(
      <PageConstraints noPaddingBottom>Test Content</PageConstraints>,
    );
    const element = container.firstChild;
    expect(element).not.toHaveStyleRule('padding-bottom', expect.anything());
    expect(element).not.toHaveStyleRule(
      'padding-bottom',
      expect.anything(),
      laptop,
    );
    expect(element).toHaveStyleRule('padding-top', '4rem', laptop);
  });
});
