import { ComponentProps, ReactNode, useState } from 'react';
import { Control, DefaultValues, FieldValues, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { ConfirmDialog, Drawer, InlineToast } from '../molecules';
import type { DrawerAction } from '../molecules/Drawer';

type DrawerProps = Extract<ComponentProps<typeof Drawer>, { title: string }>;

type EditDrawerProps<T extends FieldValues> = Omit<
  DrawerProps,
  'open' | 'onClose' | 'onCloseEnd' | 'action' | 'footer' | 'children'
> &
  Partial<Pick<DrawerProps, 'onClose' | 'onCloseEnd'>> & {
    readonly action?: Partial<DrawerAction>;
    readonly backHref: string;
    readonly defaultValues: DefaultValues<T>;
    readonly onSave: (values: T) => void | Promise<void>;
    readonly children: (form: {
      control: Control<T>;
      isSaving: boolean;
    }) => ReactNode;
  };

const EditDrawer = <T extends FieldValues>({
  action,
  backHref,
  defaultValues,
  onSave,
  children,
  ...drawerProps
}: EditDrawerProps<T>) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { isDirty, isSubmitting },
  } = useForm<T>({ defaultValues, mode: 'onTouched' });

  const close = () => {
    setConfirming(false);
    setOpen(false);
  };

  const save = handleSubmit(async (values) => {
    try {
      await onSave(values);
      close();
    } catch {
      setSaveFailed(true);
    }
  });

  return (
    <>
      <Drawer
        open={open}
        onClose={() => {
          if (isSubmitting) return;
          if (isDirty) setConfirming(true);
          else close();
        }}
        onCloseEnd={() => navigate(backHref)}
        action={{
          label: 'Save',
          onClick: save,
          enabled: isDirty && !isSubmitting && !saveFailed,
          loading: isSubmitting,
          ...action,
        }}
        {...drawerProps}
      >
        <form noValidate onSubmit={save}>
          {children({ control, isSaving: isSubmitting })}
          {saveFailed && (
            <InlineToast
              accent="error"
              message="Details not saved. Check your internet connection and try again."
              onDismiss={() => setSaveFailed(false)}
            />
          )}
        </form>
      </Drawer>
      <ConfirmDialog
        open={confirming}
        title="Discard changes?"
        description="All the information you’ve entered will be lost."
        confirmText="Discard"
        cancelText="Keep editing"
        onConfirm={close}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
};

export default EditDrawer;
