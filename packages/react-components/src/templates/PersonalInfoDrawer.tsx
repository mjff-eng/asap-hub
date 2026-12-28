import { UserDegree, UserPatchRequest, UserResponse } from '@asap-hub/model';
import { useEffect, useState } from 'react';
import { Control, Controller, useController, useWatch } from 'react-hook-form';

import {
  LabeledDropdown,
  LabeledTextField,
  LabeledTypeahead,
  ProfilePictureField,
} from '../molecules';
import { DrawerSection, EditDrawer } from '../organisms';
import { noop } from '../utils';

const degreeOptions: ReadonlyArray<{ label: string; value: UserDegree }> = [
  { label: 'BA', value: 'BA' },
  { label: 'BSc', value: 'BSc' },
  { label: 'MSc', value: 'MSc' },
  { label: 'PhD', value: 'PhD' },
  { label: 'MD', value: 'MD' },
  { label: 'MD, PhD', value: 'MD, PhD' },
  { label: 'MPH', value: 'MPH' },
  { label: 'MA', value: 'MA' },
  { label: 'MBA', value: 'MBA' },
];

const positionSuggestions = [
  'Assistant Professor',
  'Associate Professor',
  'Attending Physician',
  'CEO',
  'Department Chair',
  'Clinician Scientist',
  'Director/Co-Director',
  'Consultant',
  'Fellow',
  'Graduate student',
  'Postdoctoral Fellow',
  'Professor',
  'Project Manager',
  'Research Associate',
];

type StagedPicture = 'keep' | 'remove' | File;

type FormValues = {
  picture: StagedPicture;
  firstName: string;
  middleName: string;
  lastName: string;
  nickname: string;
  degree: UserDegree | '';
  institution: string;
  jobTitle: string;
  country: string;
  stateOrProvince: string;
  city: string;
};

const required = (message: string) => ({
  validate: (value: string) => value.trim() !== '' || message,
});

type PictureSectionProps = Pick<UserResponse, 'avatarUrl'> & {
  control: Control<FormValues>;
  enabled: boolean;
};

const PictureSection: React.FC<PictureSectionProps> = ({
  avatarUrl,
  control,
  enabled,
}) => {
  const { field } = useController({ name: 'picture', control });
  const [firstName, lastName] = useWatch({
    control,
    name: ['firstName', 'lastName'],
  });

  const picture = field.value;
  const [previewUrl, setPreviewUrl] = useState<string>();
  useEffect(() => {
    if (!(picture instanceof File)) {
      setPreviewUrl(undefined);
      return undefined;
    }
    const url = URL.createObjectURL(picture);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [picture]);

  return (
    <DrawerSection>
      <ProfilePictureField
        avatarUrl={picture === 'keep' ? avatarUrl : previewUrl}
        firstName={firstName}
        lastName={lastName}
        onImageSelect={field.onChange}
        onImageRemove={() => field.onChange(avatarUrl ? 'remove' : 'keep')}
        enabled={enabled}
      />
    </DrawerSection>
  );
};

type PersonalInfoDrawerProps = Pick<
  UserPatchRequest,
  | 'firstName'
  | 'middleName'
  | 'lastName'
  | 'nickname'
  | 'degree'
  | 'institution'
  | 'country'
  | 'stateOrProvince'
  | 'city'
  | 'jobTitle'
> &
  Pick<UserResponse, 'avatarUrl'> & {
    countrySuggestions: string[];
    loadInstitutionOptions: (newValue?: string) => Promise<string[]>;
    onSave?: (data: UserPatchRequest) => void | Promise<void>;
    onImageSelect?: (file: File) => void | Promise<void>;
    onImageRemove?: () => void | Promise<void>;
    backHref: string;
  };

const PersonalInfoDrawer: React.FC<PersonalInfoDrawerProps> = ({
  firstName = '',
  middleName = '',
  lastName = '',
  nickname = '',
  degree = '',
  institution = '',
  country = '',
  stateOrProvince = '',
  city = '',
  jobTitle = '',
  avatarUrl,

  countrySuggestions,
  loadInstitutionOptions,
  onSave = noop,
  onImageSelect = noop,
  onImageRemove = noop,
  backHref,
}) => (
  <EditDrawer<FormValues>
    title="Main details"
    backHref={backHref}
    defaultValues={{
      picture: 'keep',
      firstName,
      middleName,
      lastName,
      nickname,
      degree,
      institution,
      jobTitle,
      country,
      stateOrProvince,
      city,
    }}
    onSave={async ({ picture, ...values }) => {
      if (picture instanceof File) await onImageSelect(picture);
      else if (picture === 'remove') await onImageRemove();
      await onSave(
        Object.fromEntries(
          Object.entries(values).map(([key, value]) => [key, value.trim()]),
        ),
      );
    }}
  >
    {({ control, isSaving }) => (
      <>
        <PictureSection
          avatarUrl={avatarUrl}
          control={control}
          enabled={!isSaving}
        />
        <DrawerSection title="Name">
          <Controller
            name="firstName"
            control={control}
            rules={required('Please add your first name.')}
            render={({ field, fieldState }) => (
              <LabeledTextField
                title="First name"
                subtitle="(required)"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
            )}
          />
          <Controller
            name="middleName"
            control={control}
            render={({ field }) => (
              <LabeledTextField
                title="Middle name(s)"
                description="It will be displayed as initials."
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                enabled={!isSaving}
              />
            )}
          />
          <Controller
            name="lastName"
            control={control}
            rules={required('Please add your last name.')}
            render={({ field, fieldState }) => (
              <LabeledTextField
                title="Last name(s)"
                subtitle="(required)"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
            )}
          />
          <Controller
            name="nickname"
            control={control}
            render={({ field }) => (
              <LabeledTextField
                title="Nickname"
                description="It will be displayed in parentheses after your first name."
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                enabled={!isSaving}
              />
            )}
          />
        </DrawerSection>
        <DrawerSection title="Role">
          <Controller
            name="degree"
            control={control}
            render={({ field }) => (
              <LabeledDropdown<UserDegree | ''>
                title="Degree"
                placeholder="Choose a degree"
                options={[...degreeOptions]}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                enabled={!isSaving}
              />
            )}
          />
          <Controller
            name="institution"
            control={control}
            rules={required('Please add your institution.')}
            render={({ field, fieldState }) => (
              <LabeledTypeahead
                title="Institution"
                subtitle="(required)"
                maxLength={44}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
                loadOptions={loadInstitutionOptions}
              />
            )}
          />
          <Controller
            name="jobTitle"
            control={control}
            rules={required('Please add your position.')}
            render={({ field, fieldState }) => (
              <LabeledTypeahead
                title="Position"
                subtitle="(required)"
                maxLength={35}
                suggestions={positionSuggestions}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
            )}
          />
        </DrawerSection>
        <DrawerSection title="Location">
          <Controller
            name="country"
            control={control}
            rules={required('Please add your country.')}
            render={({ field, fieldState }) => (
              <LabeledDropdown
                title="Country"
                subtitle="(required)"
                placeholder="Choose a country"
                options={countrySuggestions.map((countryName) => ({
                  label: countryName,
                  value: countryName,
                }))}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
                noOptionsMessage={(value: { inputValue: string }) =>
                  `No countries match "${value.inputValue}"`
                }
              />
            )}
          />
          <Controller
            name="stateOrProvince"
            control={control}
            rules={required('Please add your state or province.')}
            render={({ field, fieldState }) => (
              <LabeledTextField
                title="State/ Province"
                subtitle="(required)"
                placeholder="Choose a state or province"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
            )}
          />
          <Controller
            name="city"
            control={control}
            rules={required('Please add your city.')}
            render={({ field, fieldState }) => (
              <LabeledTextField
                title="City"
                subtitle="(required)"
                placeholder="Choose a city"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
            )}
          />
        </DrawerSection>
      </>
    )}
  </EditDrawer>
);

export default PersonalInfoDrawer;
