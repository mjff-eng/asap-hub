import { UserPatchRequest, UserResponse } from '@asap-hub/model';
import {
  crnEmailExpression,
  urlExpression,
  USER_SOCIAL_RESEARCHER_ID,
} from '@asap-hub/validation';
import { css } from '@emotion/react';
import { FunctionComponent, useState } from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';

import { Button, Link, PillSelector } from '../atoms';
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
import { useScrollToAddedField } from '../hooks';
import { mailToSupport } from '../mail';
import { LabeledTextField } from '../molecules';
import { DrawerSection, EditDrawer } from '../organisms';
import { rem } from '../pixels';
import { textStyle } from '../text';
import { formatUserSocial, noop, toUserSocialUrl } from '../utils';
import { invalidEmailMessage } from './ContactInfoModal';

const styles = {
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
    display: 'inline-flex',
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
  invalidIcon: css({
    '& rect + path': { fill: colour.background['error-inverse'] },
  }),
};

const inputIconSize = 24;
const pillIconSize = 16;

const wrapIcon =
  (Icon: FunctionComponent<{ color?: string }>, adjustBackground?: boolean) =>
  (size: number, invalid?: boolean) => (
    <span
      css={[
        styles.icon,
        { '& svg': { width: rem(size), height: rem(size) } },
        adjustBackground && styles.transparentIconBackground,
        invalid && styles.invalidIcon,
      ]}
    >
      <Icon color={colour.foreground.primary} />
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
  icon: (size: number, invalid?: boolean) => JSX.Element;
  emptyMessage: string;
  pattern?: { value: RegExp; message: string };
};

// The profile's URL with at least the handle after `path`.
const profileUrl = (host: string, path = '') =>
  new RegExp(`^https?://${host}/${path}[^/\\s?#&]+\\S*$`, 'i');

const urlPattern = (title: string, value: RegExp) => ({
  value,
  message: `Please enter a valid ${title} profile URL.`,
});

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
    pattern: urlPattern(
      'Google Scholar',
      profileUrl('scholar\\.google\\.[a-z.]+', 'citations\\?(\\S*&)?user='),
    ),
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
    pattern: urlPattern(
      'Research Gate',
      profileUrl('(www\\.)?researchgate\\.net', 'profile/'),
    ),
  },
  {
    name: 'researcherId',
    label: 'ResearcherID',
    title: 'Researcher ID',
    description: 'Type your Researcher ID.',
    placeholder: 'A-1234-2015',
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
    pattern: urlPattern(
      'Bluesky',
      profileUrl('(www\\.)?bsky\\.app', 'profile/'),
    ),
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
    pattern: urlPattern('GitHub', profileUrl('(www\\.)?github\\.com')),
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
    pattern: urlPattern(
      'LinkedIn',
      profileUrl('([a-z]{2,3}\\.)?linkedin\\.com'),
    ),
  },
  {
    name: 'twitter',
    label: 'X',
    title: 'X',
    description: 'Type your X (formerly Twitter) profile URL.',
    placeholder: 'https://twitter.com/yourprofilename',
    icon: wrapIcon(XIcon),
    emptyMessage: 'Please enter your X profile URL, or remove this profile.',
    pattern: urlPattern('X', profileUrl('(www\\.)?(twitter|x)\\.com')),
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
  readonly onRemove: (name: keyof FormValues) => void;
  readonly addedFieldRef: (element: HTMLElement | null) => void;
};

// Unmounting a removed profile stops react-hook-form validating it.
const Profiles: React.FC<ProfilesProps> = ({
  control,
  isSaving,
  profiles,
  shown,
  onShow,
  onHide,
  onRemove,
  addedFieldRef,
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
            <div css={styles.profile} ref={addedFieldRef}>
              <LabeledTextField
                title={profile.title}
                description={profile.description}
                placeholder={profile.placeholder}
                labelIndicator={profile.icon(inputIconSize, !!fieldState.error)}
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
                    onRemove(profile.name);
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
                {icon(pillIconSize)}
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
  readonly onRemove: (name: keyof FormValues) => void;
  readonly orcid: string;
  readonly fallbackEmail: string;
};

const Fields: React.FC<FieldsProps> = ({
  control,
  isSaving,
  initialValues,
  onRemove,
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

  const { addedFieldRef, addAndScroll } = useScrollToAddedField();

  const show = (name: keyof FormValues) =>
    addAndScroll(() => setShown((current) => [...current, name]));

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
      <DrawerSection title="Email addresses">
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
      </DrawerSection>

      <DrawerSection title={`Websites (${websitesCount})`}>
        {(['website1', 'website2'] as const)
          .filter((name) => name === 'website1' || showWebsite2)
          .map((name, index) => (
            <Controller
              key={name}
              name={name}
              control={control}
              rules={websiteRules}
              render={({ field, fieldState }) => (
                <div css={styles.profile} ref={addedFieldRef}>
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
                  {name === 'website2' && (
                    <span css={styles.remove}>
                      <Button
                        linkStyle
                        enabled={!isSaving}
                        onClick={() => {
                          onRemove(name);
                          setShowWebsite2(false);
                        }}
                      >
                        Remove website
                      </Button>
                    </span>
                  )}
                </div>
              )}
            />
          ))}
        {!showWebsite2 && (
          <div>
            <Button
              small
              noMargin
              enabled={!isSaving}
              onClick={() => addAndScroll(() => setShowWebsite2(true))}
            >
              {plusIcon}
              Add website
            </Button>
          </div>
        )}
      </DrawerSection>

      <DrawerSection title={`Research networks (${researchCount})`}>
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
          labelIndicator={wrapIcon(OrcidSocialIcon)(inputIconSize)}
          rightIndicator={
            <span css={styles.lock}>
              <LockIcon color={colour.foreground.primary} />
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
          onRemove={onRemove}
          addedFieldRef={addedFieldRef}
        />
      </DrawerSection>

      <DrawerSection title={`Social networks (${socialCount})`}>
        <Profiles
          control={control}
          isSaving={isSaving}
          profiles={socialProfiles}
          shown={shown}
          onShow={show}
          onHide={hide}
          onRemove={onRemove}
          addedFieldRef={addedFieldRef}
        />
      </DrawerSection>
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
    googleScholar: toUserSocialUrl(googleScholar, 'googleScholar'),
    researchGate: toUserSocialUrl(researchGate, 'researchGate'),
    researcherId,
    blueSky: toUserSocialUrl(blueSky, 'blueSky'),
    github: toUserSocialUrl(github, 'github'),
    linkedIn: toUserSocialUrl(linkedIn, 'linkedIn'),
    twitter: toUserSocialUrl(twitter, 'twitter'),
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
      {({ control, isSaving, clearField }) => (
        <Fields
          control={control}
          isSaving={isSaving}
          initialValues={initialValues}
          onRemove={clearField}
          orcid={orcid}
          fallbackEmail={fallbackEmail}
        />
      )}
    </EditDrawer>
  );
};

export default ContactInfoDrawer;
