import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { dashboard } from '@asap-hub/routing';
import { Button } from '../atoms';
import { casTextStyles } from '../cas-tokens.generated';
import { colour } from '../colors';
import { arrowLeftIcon } from '../icons';
import { useNavigationBlocker } from '../navigation';
import { rem, remUnit } from '../pixels';
import { textStyle } from '../text';
import ConfirmModal from './ConfirmModal';

// The title's own 12px top margin completes the 40px gap below Back.
const backStyles = css({
  ...textStyle(casTextStyles.button.mid),
  // flex, not the link style's inline, so the label's line box doesn't add
  // height over the 36px button
  display: 'flex',
  alignItems: 'center',
  alignSelf: 'flex-start',
  gap: rem(8),
  padding: `${rem(8)} 0`,
  marginBottom: rem(28),
  color: colour.foreground.button.tertiary.default,
  textDecoration: 'none',
  ':hover, :focus': {
    color: colour.foreground.button.tertiary.hover,
    textDecoration: 'none',
  },
  '> svg': {
    width: remUnit(20),
    height: remUnit(20),
  },
});

const FormBackButton: React.FC = () => {
  const navigate = useNavigate();
  const { key } = useLocation();
  const { isBlocked, allowNextNavigation, setDiscardDialog } =
    useNavigationBlocker();
  // Set while the dialog is open: what Discard does instead of going back,
  // like following the link the user clicked
  const [confirmingDiscard, setConfirmingDiscard] = useState<{
    onDiscard?: () => void;
  } | null>(null);
  useEffect(() => {
    setDiscardDialog((onDiscard) => setConfirmingDiscard({ onDiscard }));
    return () => setDiscardDialog(null);
  }, [setDiscardDialog]);
  // The sign-in redirect replaces a deep link under a new key, but React
  // Router's history index stays 0. Read once: the guard entry the form pushes
  // later has no index.
  const [isFirstEntry] = useState(() => window.history.state?.idx === 0);

  const goBack = () => {
    // A form opened straight from its URL has no page of the Hub to go back to
    if (key === 'default' || isFirstEntry) {
      // Replacing the guard entry keeps browser back from showing the form twice
      void navigate(dashboard({}).$, { replace: isBlocked });
      return;
    }
    if (isBlocked) {
      allowNextNavigation();
    }
    void navigate(-1);
  };

  return (
    <>
      <Button
        linkStyle
        overrideStyles={backStyles}
        onClick={() => (isBlocked ? setConfirmingDiscard({}) : goBack())}
      >
        <>
          {arrowLeftIcon}
          Back
        </>
      </Button>
      {confirmingDiscard && (
        <ConfirmModal
          hideClose
          title="Discard changes?"
          description="All the information you've entered will be lost."
          cancelText="Keep editing"
          confirmText="Discard"
          onCancel={() => setConfirmingDiscard(null)}
          onSave={() => {
            setConfirmingDiscard(null);
            (confirmingDiscard.onDiscard ?? goBack)();
          }}
        />
      )}
    </>
  );
};

export default FormBackButton;
