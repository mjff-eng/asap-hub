import { useState } from 'react';
import { Button, ConfirmDialog } from '@asap-hub/react-components';

export default {
  title: 'Molecules / Confirm Dialog',
  component: ConfirmDialog,
};

export const Normal = () => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <ConfirmDialog
        open={open}
        title="Discard changes?"
        description="All the information you’ve entered will be lost."
        confirmText="Discard"
        cancelText="Keep editing"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
};
