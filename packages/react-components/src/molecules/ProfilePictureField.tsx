import { css } from '@emotion/react';
import { useRef } from 'react';

import { Avatar, Button } from '../atoms';
import { casTextStyles } from '../cas-tokens.generated';
import { colour } from '../colors';
import { editSquareIcon, uploadIcon } from '../icons';
import { mediaBelow, mediaFrom } from '../layout';
import { rem } from '../pixels';
import { captionRegularStyles, textStyle } from '../text';

const styles = {
  container: css({
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    alignItems: 'center',
    [mediaBelow.tablet]: {
      gridTemplateAreas: '"avatar actions" "helper helper"',
      gap: rem(24),
    },
    [mediaFrom.tablet]: {
      gridTemplateAreas: '"avatar actions" "avatar helper"',
      gridTemplateRows: '1fr 1fr',
      columnGap: rem(32),
      rowGap: rem(8),
    },
  }),
  avatar: css({
    gridArea: 'avatar',
    margin: 0,
    width: rem(96),
    [mediaFrom.tablet]: {
      width: rem(120),
    },
  }),
  actions: css({
    gridArea: 'actions',
    display: 'flex',
    [mediaBelow.tablet]: {
      flexDirection: 'column',
      gap: rem(8),
    },
    [mediaFrom.tablet]: {
      alignSelf: 'end',
      alignItems: 'center',
      gap: rem(12),
    },
  }),
  button: css({
    padding: `${rem(8)} ${rem(12)}`,
    '> svg': { stroke: 'currentColor' },
    [mediaBelow.tablet]: {
      maxWidth: 'none',
    },
    [mediaFrom.tablet]: {
      flexGrow: 0,
    },
  }),
  remove: css({
    alignSelf: 'center',
    '& > button': {
      ...textStyle(casTextStyles.button.mid),
      padding: `${rem(8)} ${rem(12)}`,
    },
  }),
  helper: css({
    gridArea: 'helper',
    margin: 0,
    color: colour.foreground.quaternary,
    ...captionRegularStyles,
    [mediaFrom.tablet]: {
      alignSelf: 'start',
    },
  }),
  input: css({
    display: 'none',
  }),
};

type ProfilePictureFieldProps = {
  readonly avatarUrl?: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly onImageSelect: (file: File) => void;
  readonly onImageRemove: () => void;
  readonly enabled?: boolean;
};

const ProfilePictureField: React.FC<ProfilePictureFieldProps> = ({
  avatarUrl,
  firstName,
  lastName,
  onImageSelect,
  onImageRemove,
  enabled = true,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div css={styles.container}>
      <Avatar
        imageUrl={avatarUrl}
        firstName={firstName}
        lastName={lastName}
        overrideStyles={styles.avatar}
      />
      <div css={styles.actions}>
        <Button
          small
          noMargin
          enabled={enabled}
          overrideStyles={styles.button}
          onClick={() => inputRef.current?.click()}
        >
          {avatarUrl ? editSquareIcon : uploadIcon}
          {avatarUrl ? 'Edit' : 'Upload picture'}
        </Button>
        {avatarUrl && (
          <span css={styles.remove}>
            <Button linkStyle enabled={enabled} onClick={onImageRemove}>
              Remove
            </Button>
          </span>
        )}
        <input
          ref={inputRef}
          css={styles.input}
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Profile picture file"
          disabled={!enabled}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onImageSelect(file);
            // lets the same file be picked again after it was removed
            // eslint-disable-next-line no-param-reassign
            event.target.value = '';
          }}
        />
      </div>
      <p css={styles.helper}>
        PNG or JPG, at least 200 by 200 pixels and up to 10 MB.
      </p>
    </div>
  );
};

export default ProfilePictureField;
