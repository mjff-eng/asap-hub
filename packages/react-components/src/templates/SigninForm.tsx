import { css } from '@emotion/react';
import { ComponentProps } from 'react';

import { Display, Divider, Paragraph } from '../atoms';
import { EmailPasswordSignin, SsoButtons } from '../organisms';
import { formTargetWidth, rem, remUnit } from '../pixels';
import { mediaFrom } from '../layout';

const styles = css({
  width: rem(formTargetWidth),
  maxWidth: '100%',
  display: 'grid',
  gridGap: remUnit(12),
  [mediaFrom.tablet]: {
    gridGap: remUnit(24),
  },
});
const headerStyles = css({
  textAlign: 'center',
});
const ignoreWidthStyles = css({
  width: 0,
  minWidth: '100%',
});

type SigninProps = {
  signup?: boolean;
  appName?: string;
} & ComponentProps<typeof SsoButtons> &
  ComponentProps<typeof EmailPasswordSignin>;
const Signin: React.FC<SigninProps> = ({
  signup = false,

  onGoogleSignin,
  onOrcidSignin,
  appName = 'CRN Hub',
  ...props
}) => (
  <article css={styles}>
    <header css={[headerStyles, ignoreWidthStyles]}>
      <Display legacyMargin styleAsHeading={4}>
        {signup ? 'Choose a login method' : `Sign in to the ${appName}`}
      </Display>
      {signup ? (
        <Paragraph accent="tertiary">
          Please remember your choice, you'll need it to log in to the Hub in
          the future.
        </Paragraph>
      ) : null}
    </header>
    <SsoButtons onGoogleSignin={onGoogleSignin} onOrcidSignin={onOrcidSignin} />
    <div css={ignoreWidthStyles}>
      <Divider>or</Divider>
    </div>
    <EmailPasswordSignin signup={signup} {...props} />
  </article>
);

export default Signin;
