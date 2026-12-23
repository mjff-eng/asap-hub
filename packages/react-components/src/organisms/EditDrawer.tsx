import { isServerValidationError } from '@asap-hub/model';
import { css } from '@emotion/react';
import { ComponentProps, ReactNode, useState } from 'react';
import {
  Control,
  DefaultValues,
  FieldValues,
  Path,
  PathValue,
  useForm,
} from 'react-hook-form';
import { useNavigate } from 'react-router';

import { Button } from '../atoms';
import { useSaveFailureFeedback } from '../hooks';
import { CircleCrossIcon } from '../icons';
import { ConfirmDialog, Drawer, FormErrorMessage } from '../molecules';
import type { DrawerAction } from '../molecules/Drawer';
import { rem } from '../pixels';

const styles = {
  footer: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
};

const countErrors = (errors: unknown): number => {
  if (!errors || typeof errors !== 'object') return 0;
  const { type, message } = errors as { type?: unknown; message?: unknown };
  if (typeof type === 'string' || typeof message === 'string') return 1;
  return Object.values(errors).reduce<number>(
    (count, error) => count + countErrors(error),
    0,
  );
};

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
    readonly serverErrors?: Partial<
      Record<string, { field: Path<T>; message: string }>
    >;
    readonly children: (form: {
      control: Control<T>;
      isSaving: boolean;
      clearField: (name: Path<T>) => void;
    }) => ReactNode;
  };

const EditDrawer = <T extends FieldValues>({
  action,
  backHref,
  defaultValues,
  onSave,
  serverErrors = {},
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
    setError,
    setValue,
    clearErrors,
    formState: { errors, isDirty, isSubmitting, submitCount },
  } = useForm<T>({ defaultValues, mode: 'onTouched' });

  const close = () => {
    setConfirming(false);
    setOpen(false);
  };

  const errorCount = countErrors(errors);
  const fieldsMessage =
    errorCount === 1
      ? '1 field needs fixing before you can save.'
      : `${errorCount} fields need fixing before you can save.`;

  const { formRef, actionRef } = useSaveFailureFeedback<
    HTMLFormElement,
    HTMLDivElement
  >(submitCount, errorCount > 0);

  const clearField = (name: Path<T>) => {
    setValue(name, '' as PathValue<T, Path<T>>, { shouldDirty: true });
    clearErrors(name);
  };

  const save = handleSubmit(
    async (values) => {
      setSaveFailed(false);
      try {
        await onSave(values);
        close();
      } catch (error) {
        const fieldErrors = isServerValidationError(error)
          ? error.validationErrors.flatMap(({ instancePath }) => {
              const fieldError = serverErrors[instancePath];
              return fieldError ? [fieldError] : [];
            })
          : [];
        fieldErrors.forEach(({ field, message }) =>
          setError(field, { message }),
        );
        if (fieldErrors.length === 0) setSaveFailed(true);
      }
    },
    () => setSaveFailed(false),
  );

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
        footer={
          <div css={styles.footer}>
            {saveFailed && (
              <FormErrorMessage
                title="Details not saved."
                icon={<CircleCrossIcon />}
                onDismiss={() => setSaveFailed(false)}
              >
                Check your internet connection and try again.
              </FormErrorMessage>
            )}
            {!saveFailed && submitCount > 0 && errorCount > 0 && (
              <FormErrorMessage>{fieldsMessage}</FormErrorMessage>
            )}
            <div ref={actionRef}>
              <Button
                primary
                fullWidth
                noMargin
                loading={action?.loading ?? isSubmitting}
                onClick={action?.onClick ?? save}
                enabled={(action?.enabled ?? isDirty) && !isSubmitting}
              >
                {action?.label ?? 'Save'}
              </Button>
            </div>
          </div>
        }
        {...drawerProps}
      >
        <form ref={formRef} noValidate onSubmit={save}>
          {children({
            control,
            isSaving: isSubmitting,
            clearField,
          })}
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
