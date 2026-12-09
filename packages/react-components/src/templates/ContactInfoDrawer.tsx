import { UserPatchRequest, UserResponse } from '@asap-hub/model';
import {
  crnEmailExpression,
  urlExpression,
  USER_SOCIAL_RESEARCHER_ID,
} from '@asap-hub/validation';
import { css } from '@emotion/react';
import { FunctionComponent, useState } from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';

import { Button, Headline3, Link, PillSelector } from '../atoms';
import { casTextStyles } from '../cas-tokens.generated';
import { colour } from '../colors';
import {
  BlueSkyIcon,
  GithubIcon,
  GlobeIcon,
  GoogleScholarIcon,
  LinkedInIcon,
  LockIcon,
  OrcidSocialIcon,
  plusIcon,
  ResearcherIdIcon,
  ResearchGateIcon,
  XIcon,
} from '../icons';
import { mailToSupport } from '../mail';
import { LabeledTextField } from '../molecules';
import { EditDrawer } from '../organisms';
import { rem } from '../pixels';
import { textStyle } from '../text';
import { formatUserSocial, noop } from '../utils';
import { invalidEmailMessage } from './ContactInfoModal';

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
  profile: css({
    position: 'relative',
  }),
  remove: css({
    position: 'absolute',
    top: 0,
    right: 0,
    '& > button': textStyle(casTextStyles.button.small),
  }),
  icon: css({
    width: 24,
    display: 'inline-flex',
    textAlign: 'center',
    alignItems: 'center',
  }),
  // LockIcon is 64px.
  lock: css({
    display: 'inline-flex',
    '& svg': { width: rem(24), height: rem(24) },
  }),
  transparentIconBackground: css({
    '& > svg > path:first-of-type': { fill: 'transparent' },
  }),
};

const wrapIcon = (
  Icon: FunctionComponent<{ color?: string }>,
  adjustBackground?: boolean,
) => (
  <span
    css={[styles.icon, adjustBackground && styles.transparentIconBackground]}
  >
    <Icon color={colour.neutral[600]} />
  </span>
);

type FormValues = {
  contactEmail: string;
  personalEmail: string;
  website1: string;
  website2: string;
  googleScholar: string;
  researchGate: string;
  researcherId: string;
  blueSky: string;
  github: string;
  linkedIn: string;
  twitter: string;
};

type Profile = {
  name: keyof FormValues;
  label: string;
  title: string;
  description: string;
  placeholder: string;
  icon: JSX.Element;
  emptyMessage: string;
  pattern?: { value: RegExp; message: string };
};

const researchProfiles: ReadonlyArray<Profile> = [
  {
    name: 'googleScholar',
    label: 'Google Scholar',
    title: 'Google Scholar',
    description: 'Type your Google Scholar profile URL.',
    placeholder: 'https://scholar.google.com/citations?user=profileID',
    icon: wrapIcon(GoogleScholarIcon, true),
    emptyMessage:
      'Please enter your Google Scholar profile URL, or remove this profile.',
  },
  {
    name: 'researchGate',
    label: 'ResearchGate',
    title: 'Research Gate',
    description: 'Type your Research Gate profile URL.',
    placeholder: 'https://www.researchgate.net/profile/profileID',
    icon: wrapIcon(ResearchGateIcon, true),
    emptyMessage:
      'Please enter your Research Gate profile URL, or remove this profile.',
  },
  {
    name: 'researcherId',
    label: 'ResearcherID',
    title: 'Researcher ID',
    description: 'Type your Researcher ID.',
    placeholder: '0-0000-0000',
    icon: wrapIcon(ResearcherIdIcon, true),
    emptyMessage: 'Please enter your Researcher ID, or remove this profile.',
    pattern: {
      value: USER_SOCIAL_RESEARCHER_ID,
      message: 'Please enter a valid Researcher ID',
    },
  },
];

const socialProfiles: ReadonlyArray<Profile> = [
  {
    name: 'blueSky',
    label: 'Bluesky',
    title: 'Bluesky',
    description: 'Type your Bluesky profile URL.',
    placeholder: 'https://bsky.app/profile/yourprofilename',
    icon: wrapIcon(BlueSkyIcon),
    emptyMessage:
      'Please enter your Bluesky profile URL, or remove this profile.',
  },
  {
    name: 'github',
    label: 'GitHub',
    title: 'GitHub',
    description: 'Type your GitHub profile URL.',
    placeholder: 'https://github.com/yourprofilename',
    icon: wrapIcon(GithubIcon, true),
    emptyMessage:
      'Please enter your GitHub profile URL, or remove this profile.',
  },
  {
    name: 'linkedIn',
    label: 'LinkedIn',
    title: 'LinkedIn',
    description: 'Type your LinkedIn profile URL.',
    placeholder: 'https://www.linkedin.com/in/yourprofilename',
    icon: wrapIcon(LinkedInIcon, true),
    emptyMessage:
      'Please enter your LinkedIn profile URL, or remove this profile.',
  },
  {
    name: 'twitter',
    label: 'X',
    title: 'X',
    description: 'Type your X (formerly Twitter) profile URL.',
    placeholder: 'https://twitter.com/yourprofilename',
    icon: wrapIcon(XIcon),
    emptyMessage: 'Please enter your X profile URL, or remove this profile.',
  },
];

const emailRules = {
  pattern: {
    value: new RegExp(crnEmailExpression),
    message: invalidEmailMessage,
  },
};
const websiteRules = {
  pattern: {
    value: new RegExp(urlExpression),
    message: 'Please enter a valid URL, starting with http://',
  },
};

const filled = (value?: string) => !!value?.trim();

type ProfilesProps = {
  readonly control: Control<FormValues>;
  readonly isSaving: boolean;
  readonly profiles: ReadonlyArray<Profile>;
  readonly shown: ReadonlyArray<keyof FormValues>;
  readonly onShow: (name: keyof FormValues) => void;
  readonly onHide: (name: keyof FormValues) => void;
};

// Unmounting a removed profile stops react-hook-form validating it.
const Profiles: React.FC<ProfilesProps> = ({
  control,
  isSaving,
  profiles,
  shown,
  onShow,
  onHide,
}) => (
  <>
    {profiles
      .filter(({ name }) => shown.includes(name))
      .map((profile) => (
        <Controller
          key={profile.name}
          name={profile.name}
          control={control}
          rules={{
            validate: (value) => filled(value) || profile.emptyMessage,
            pattern: profile.pattern,
          }}
          render={({ field, fieldState }) => (
            <div css={styles.profile}>
              <LabeledTextField
                title={profile.title}
                description={profile.description}
                placeholder={profile.placeholder}
                labelIndicator={profile.icon}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
              <span css={styles.remove}>
                <Button
                  linkStyle
                  enabled={!isSaving}
                  onClick={() => {
                    field.onChange('');
                    onHide(profile.name);
                  }}
                >
                  Remove profile
                </Button>
              </span>
            </div>
          )}
        />
      ))}
    {profiles.some(({ name }) => !shown.includes(name)) && (
      <PillSelector<keyof FormValues>
        options={profiles
          .filter(({ name }) => !shown.includes(name))
          .map(({ name, label, icon }) => ({
            value: name,
            label,
            icon: (
              <>
                {plusIcon}
                {icon}
              </>
            ),
          }))}
        value={[]}
        onChange={(picked) => picked.forEach(onShow)}
        enabled={!isSaving}
      />
    )}
  </>
);

type FieldsProps = {
  readonly control: Control<FormValues>;
  readonly isSaving: boolean;
  readonly initialValues: FormValues;
  readonly orcid: string;
  readonly fallbackEmail: string;
};

const Fields: React.FC<FieldsProps> = ({
  control,
  isSaving,
  initialValues,
  orcid,
  fallbackEmail,
}) => {
  const values = useWatch({ control });
  const [shown, setShown] = useState<ReadonlyArray<keyof FormValues>>(() =>
    [...researchProfiles, ...socialProfiles]
      .map(({ name }) => name)
      .filter((name) => filled(initialValues[name])),
  );

  const [showWebsite2, setShowWebsite2] = useState(
    filled(initialValues.website2),
  );

  const show = (name: keyof FormValues) =>
    setShown((current) => [...current, name]);

  const hide = (name: keyof FormValues) =>
    setShown((current) => current.filter((shownName) => shownName !== name));

  const count = (names: ReadonlyArray<keyof FormValues>) =>
    names.filter((name) => filled(values[name])).length;
  const websitesCount = count(['website1', 'website2']);
  const researchCount =
    (filled(orcid) ? 1 : 0) + count(researchProfiles.map(({ name }) => name));
  const socialCount = count(socialProfiles.map(({ name }) => name));

  return (
    <>
      <section css={styles.section}>
        <Headline3 styleAsHeading={5}>Email addresses</Headline3>
        <Controller
          name="contactEmail"
          control={control}
          rules={emailRules}
          render={({ field, fieldState }) => (
            <LabeledTextField
              type="email"
              title="Contact email"
              description={
                <>
                  People in the ASAP Network will contact you using{' '}
                  <strong css={{ color: colour.foreground.primary }}>
                    {fallbackEmail}
                  </strong>
                  . To use a different correspondence email address, please add
                  it below.
                </>
              }
              hint="Note: This will not affect the way you log in to the Hub."
              placeholder="Add a different email"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              customValidationMessage={fieldState.error?.message}
              enabled={!isSaving}
            />
          )}
        />
        <Controller
          name="personalEmail"
          control={control}
          rules={emailRules}
          render={({ field, fieldState }) => (
            <LabeledTextField
              type="email"
              title="Personal email"
              description="Enter a permanent personal email (e.g., Gmail or Yahoo) where we can reach you once you transition to a CRN alum. Because alumni lose access to the CRN Hub, ASAP staff may use this information to keep in touch."
              hint="Note: This address is hidden from the community and will not appear on your profile. Only administrative staff will have access."
              placeholder="Add a personal email"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              customValidationMessage={fieldState.error?.message}
              enabled={!isSaving}
            />
          )}
        />
      </section>

      <section css={styles.section}>
        <Headline3
          styleAsHeading={5}
        >{`Websites (${websitesCount})`}</Headline3>
        {(['website1', 'website2'] as const)
          .filter((name) => name === 'website1' || showWebsite2)
          .map((name, index) => (
            <Controller
              key={name}
              name={name}
              control={control}
              rules={websiteRules}
              render={({ field, fieldState }) => (
                <LabeledTextField
                  title={`Website ${index + 1}`}
                  placeholder="https://example.com"
                  labelIndicator={<GlobeIcon />}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  customValidationMessage={fieldState.error?.message}
                  enabled={!isSaving}
                />
              )}
            />
          ))}
        {!showWebsite2 && (
          <div>
            <Button
              small
              noMargin
              enabled={!isSaving}
              onClick={() => setShowWebsite2(true)}
            >
              {plusIcon}
              Add website
            </Button>
          </div>
        )}
      </section>

      <section css={styles.section}>
        <Headline3 styleAsHeading={5}>
          {`Research networks (${researchCount})`}
        </Headline3>
        <LabeledTextField
          title="ORCID iD"
          hint={
            <>
              To change your ORCID please{' '}
              <Link
                href={mailToSupport({ subject: `Orcid change for "${orcid}"` })}
              >
                contact ASAP
              </Link>
            </>
          }
          placeholder="0000-0000-0000-0000"
          labelIndicator={wrapIcon(OrcidSocialIcon)}
          rightIndicator={
            <span css={styles.lock}>
              <LockIcon color={colour.neutral[600]} />
            </span>
          }
          value={orcid}
          enabled={false}
        />
        <Profiles
          control={control}
          isSaving={isSaving}
          profiles={researchProfiles}
          shown={shown}
          onShow={show}
          onHide={hide}
        />
      </section>

      <section css={styles.section}>
        <Headline3 styleAsHeading={5}>
          {`Social networks (${socialCount})`}
        </Headline3>
        <Profiles
          control={control}
          isSaving={isSaving}
          profiles={socialProfiles}
          shown={shown}
          onShow={show}
          onHide={hide}
        />
      </section>
    </>
  );
};

type ContactInfoDrawerProps = {
  readonly email?: string;
  readonly personalEmail?: string;
  readonly fallbackEmail: string;
  readonly backHref: string;
  readonly onSave?: (data: UserPatchRequest) => void | Promise<void>;
} & Pick<UserResponse, 'social'>;

const serverErrors = {
  '/contactEmail': { field: 'contactEmail', message: invalidEmailMessage },
  '/personalEmail': { field: 'personalEmail', message: invalidEmailMessage },
} as const;

const ContactInfoDrawer: React.FC<ContactInfoDrawerProps> = ({
  email = '',
  personalEmail = '',
  fallbackEmail,
  social: {
    website1 = '',
    website2 = '',
    orcid = '',
    github = '',
    linkedIn = '',
    googleScholar = '',
    researchGate = '',
    researcherId = '',
    twitter = '',
    blueSky = '',
  } = {},
  backHref,
  onSave = noop,
}) => {
  const initialValues: FormValues = {
    contactEmail: email,
    personalEmail,
    website1,
    website2,
    googleScholar,
    researchGate,
    researcherId,
    blueSky,
    github,
    linkedIn,
    twitter,
  };

  return (
    <EditDrawer<FormValues>
      title="Contact details"
      backHref={backHref}
      defaultValues={initialValues}
      serverErrors={serverErrors}
      onSave={(values) =>
        onSave({
          contactEmail: values.contactEmail,
          personalEmail: values.personalEmail,
          social: {
            twitter: formatUserSocial(values.twitter, 'twitter') || undefined,
            blueSky: formatUserSocial(values.blueSky, 'blueSky') || undefined,
            researcherId: values.researcherId || undefined,
            researchGate:
              formatUserSocial(values.researchGate, 'researchGate') ||
              undefined,
            github: formatUserSocial(values.github, 'github') || undefined,
            googleScholar:
              formatUserSocial(values.googleScholar, 'googleScholar') ||
              undefined,
            linkedIn:
              formatUserSocial(values.linkedIn, 'linkedIn') || undefined,
            website1: values.website1 || undefined,
            website2: values.website2 || undefined,
          },
        })
      }
    >
      {({ control, isSaving }) => (
        <Fields
          control={control}
          isSaving={isSaving}
          initialValues={initialValues}
          orcid={orcid}
          fallbackEmail={fallbackEmail}
        />
      )}
    </EditDrawer>
  );
};

export default ContactInfoDrawer;
