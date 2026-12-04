import { pageContentVerticalPaddingStyles } from '@asap-hub/react-components';
import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import { layoutContentStyles, sectionsStyles } from '../layout';

import { OnboardingPageHeader, OnboardingPageFooter } from '../organisms';

type OnboardingPageProps = ComponentProps<typeof OnboardingPageHeader> &
  ComponentProps<typeof OnboardingPageFooter> & {
    children?: React.ReactNode;
  };

const containerStyles = css(sectionsStyles, pageContentVerticalPaddingStyles);

const OnboardingPage: React.FC<OnboardingPageProps> = ({
  children,
  steps,
  ...footerProps
}) => (
  <article css={layoutContentStyles}>
    <OnboardingPageHeader steps={steps} />
    <main css={containerStyles}>{children}</main>
    <OnboardingPageFooter {...footerProps} />
  </article>
);

export default OnboardingPage;
