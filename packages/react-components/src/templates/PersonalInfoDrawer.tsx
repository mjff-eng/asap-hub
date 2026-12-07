import { UserDegree, UserPatchRequest } from '@asap-hub/model';
import { css } from '@emotion/react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { Headline3 } from '../atoms';
import { colour } from '../colors';
import {
  ConfirmDialog,
  Drawer,
  InlineToast,
  LabeledDropdown,
  LabeledTextField,
  LabeledTypeahead,
} from '../molecules';
import { rem } from '../pixels';
import { noop } from '../utils';

const styles = {
  section: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(24),
    padding: `${rem(24)} 0`,
    '& + &': {
      borderTop: `1px solid ${colour.border.secondary}`,
    },
  }),
};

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
> & {
  countrySuggestions: string[];
  loadInstitutionOptions: (newValue?: string) => Promise<string[]>;
  onSave?: (data: UserPatchRequest) => void | Promise<void>;
  backHref: string;
};

const PersonalInfoDrawer: React.FC<PersonalInfoDrawerProps> = ({
  firstName = '',
  middleName = '',
  lastName = '',
  nickname = '',
  degree = '' as const,
  institution = '',
  country = '',
  stateOrProvince = '',
  city = '',
  jobTitle = '',

  countrySuggestions,
  loadInstitutionOptions,
  onSave = noop,
  backHref,
}) => {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState<'initial' | 'isSaving' | 'hasError'>(
    'initial',
  );

  const [newFirstName, setNewFirstName] = useState(firstName);
  const [newMiddleName, setNewMiddleName] = useState(middleName);
  const [newLastName, setNewLastName] = useState(lastName);
  const [newNickname, setNewNickname] = useState(nickname);
  const [newDegree, setNewDegree] = useState<UserDegree | ''>(degree);
  const [newInstitution, setNewInstitution] = useState(institution);
  const [newJobTitle, setNewJobTitle] = useState(jobTitle);
  const [newCountry, setNewCountry] = useState(country);
  const [newStateOrProvince, setNewStateOrProvince] = useState(stateOrProvince);
  const [newCity, setNewCity] = useState(city);

  const isSaving = status === 'isSaving';
  const hasError = status === 'hasError';

  const dirty =
    newFirstName !== firstName ||
    newMiddleName !== middleName ||
    newLastName !== lastName ||
    newNickname !== nickname ||
    newDegree !== degree ||
    newInstitution !== institution ||
    newJobTitle !== jobTitle ||
    newCountry !== country ||
    newStateOrProvince !== stateOrProvince ||
    newCity !== city;

  const close = () => {
    setConfirming(false);
    setOpen(false);
  };

  const save = async () => {
    if (!formRef.current?.reportValidity()) return;
    setStatus('isSaving');
    try {
      await onSave(
        Object.fromEntries(
          Object.entries({
            firstName: newFirstName,
            middleName: newMiddleName,
            lastName: newLastName,
            nickname: newNickname,
            degree: newDegree,
            institution: newInstitution,
            jobTitle: newJobTitle,
            country: newCountry,
            stateOrProvince: newStateOrProvince,
            city: newCity,
          }).map(([key, value]) => [key, value.trim()]),
        ),
      );
      setStatus('initial');
      close();
    } catch {
      setStatus('hasError');
    }
  };

  return (
    <>
      <Drawer
        open={open}
        title="Main details"
        onClose={() => {
          if (isSaving) return;
          if (dirty) setConfirming(true);
          else close();
        }}
        onCloseEnd={() => navigate(backHref)}
        action={{
          label: 'Save',
          onClick: save,
          enabled: dirty && !isSaving && !hasError,
          loading: isSaving,
        }}
      >
        <form ref={formRef}>
          <section css={styles.section}>
            <Headline3 styleAsHeading={5} noMargin>
              Name
            </Headline3>
            <LabeledTextField
              title="First name"
              subtitle="(required)"
              required
              getValidationMessage={() => 'Please add your first name.'}
              onChange={setNewFirstName}
              value={newFirstName}
              enabled={!isSaving}
            />
            <LabeledTextField
              title="Middle name(s)"
              description="It will be displayed as initials."
              onChange={setNewMiddleName}
              value={newMiddleName}
              enabled={!isSaving}
            />
            <LabeledTextField
              title="Last name(s)"
              subtitle="(required)"
              required
              getValidationMessage={() => 'Please add your last name.'}
              onChange={setNewLastName}
              value={newLastName}
              enabled={!isSaving}
            />
            <LabeledTextField
              title="Nickname"
              description="It will be displayed in parentheses after your first name."
              onChange={setNewNickname}
              value={newNickname}
              enabled={!isSaving}
            />
          </section>
          <section css={styles.section}>
            <Headline3 styleAsHeading={5} noMargin>
              Role
            </Headline3>
            <LabeledDropdown<UserDegree | ''>
              title="Degree"
              placeholder="Choose a degree"
              options={[...degreeOptions]}
              onChange={setNewDegree}
              value={newDegree}
              enabled={!isSaving}
            />
            <LabeledTypeahead
              title="Institution"
              subtitle="(required)"
              required
              getValidationMessage={() => 'Please add your institution.'}
              maxLength={44}
              onChange={setNewInstitution}
              value={newInstitution}
              enabled={!isSaving}
              loadOptions={loadInstitutionOptions}
            />
            <LabeledTypeahead
              title="Position"
              subtitle="(required)"
              required
              getValidationMessage={() => 'Please add your position.'}
              maxLength={35}
              suggestions={positionSuggestions}
              onChange={setNewJobTitle}
              value={newJobTitle}
              enabled={!isSaving}
            />
          </section>
          <section css={styles.section}>
            <Headline3 styleAsHeading={5} noMargin>
              Location
            </Headline3>
            <LabeledDropdown
              title="Country"
              subtitle="(required)"
              required
              placeholder="Choose a country"
              getValidationMessage={() => 'Please add your country.'}
              options={countrySuggestions.map((countryName) => ({
                label: countryName,
                value: countryName,
              }))}
              onChange={setNewCountry}
              value={newCountry}
              enabled={!isSaving}
              noOptionsMessage={(value: { inputValue: string }) =>
                `No countries match "${value.inputValue}"`
              }
            />
            <LabeledTextField
              title="State/ Province"
              subtitle="(required)"
              required
              placeholder="Choose a state or province"
              getValidationMessage={() => 'Please add your state or province.'}
              onChange={setNewStateOrProvince}
              value={newStateOrProvince}
              enabled={!isSaving}
            />
            <LabeledTextField
              title="City"
              subtitle="(required)"
              required
              placeholder="Choose a city"
              getValidationMessage={() => 'Please add your city.'}
              onChange={setNewCity}
              value={newCity}
              enabled={!isSaving}
            />
          </section>
          {status === 'hasError' && (
            <InlineToast
              accent="error"
              message="Details not saved. Check your internet connection and try again."
              onDismiss={() => setStatus('initial')}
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

export default PersonalInfoDrawer;
