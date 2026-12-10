import { UserPatchRequest, UserResponse } from '@asap-hub/model';
import { Controller } from 'react-hook-form';

import { Paragraph } from '../atoms';
import { LabeledTextArea } from '../molecules';
import { DrawerSection, EditDrawer } from '../organisms';
import { noop } from '../utils';

type FormValues = {
  researchInterests: string;
  responsibilities: string;
  reachOut: string;
};

const required = (message: string) => ({
  validate: (value: string) => !!value.trim() || message,
});

type RoleDrawerProps = Pick<
  UserResponse,
  'researchInterests' | 'responsibilities' | 'reachOut' | 'role' | 'firstName'
> & {
  readonly onSave?: (data: UserPatchRequest) => void | Promise<void>;
  readonly backHref: string;
};

const RoleDrawer: React.FC<RoleDrawerProps> = ({
  researchInterests = '',
  responsibilities = '',
  reachOut = '',
  role,
  firstName,
  onSave = noop,
  backHref,
}) => {
  const isStaff = role === 'Staff';

  return (
    <EditDrawer<FormValues>
      title="Roles"
      backHref={backHref}
      defaultValues={{ researchInterests, responsibilities, reachOut }}
      onSave={(values) =>
        onSave({
          researchInterests: values.researchInterests.trim(),
          responsibilities: values.responsibilities.trim(),
          reachOut: values.reachOut.trim(),
        })
      }
    >
      {({ control, isSaving }) => (
        <DrawerSection>
          <Paragraph noMargin accent="tertiary">
            Tell the network what role you play in your team and your main
            research goals by completing this part of your profile. Tip: Refer
            to yourself in the third person.
          </Paragraph>
          {!isStaff && (
            <Controller
              name="researchInterests"
              control={control}
              rules={required('Please add your main research interest.')}
              render={({ field, fieldState }) => (
                <LabeledTextArea
                  title="Main research interests"
                  subtitle="(required)"
                  placeholder="Example: Randy is interested in how cells package and release exosomes, and whether these vesicles help spread misfolded proteins between neurons in Parkinson’s disease."
                  maxLength={200}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  customValidationMessage={fieldState.error?.message}
                  enabled={!isSaving}
                />
              )}
            />
          )}
          <Controller
            name="responsibilities"
            control={control}
            rules={required('Please add your responsibilities.')}
            render={({ field, fieldState }) => (
              <LabeledTextArea
                title="Responsibilities"
                subtitle="(required)"
                placeholder="Example: Randy will be responsible for applying basic principles he developed from studies of a simple eukaryote, yeast, to investigate the mechanisms of intracellular vesicular transport and biogenesis of extracellular vesicles (exosomes) in cultured human cells."
                maxLength={500}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
            )}
          />
          {isStaff && (
            <Controller
              name="reachOut"
              control={control}
              render={({ field }) => (
                <LabeledTextArea
                  title={`Reach out to ${firstName} if…`}
                  placeholder="Example: You have questions about preclinical tools, data sharing, subgroup meetings or collaboration opportunities."
                  maxLength={250}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  enabled={!isSaving}
                />
              )}
            />
          )}
        </DrawerSection>
      )}
    </EditDrawer>
  );
};

export default RoleDrawer;
