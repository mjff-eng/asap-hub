import { ResearchTagDataObject } from '@asap-hub/model';
import { css } from '@emotion/react';

import { Link } from '../atoms';
import { mailToSupport } from '../mail';
import { LabeledMultiSelect } from '../molecules';
import { rem } from '../pixels';

const minimumTags = 5;

const styles = {
  container: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
};

export const validateTags = (tags: ReadonlyArray<ResearchTagDataObject>) =>
  tags.length >= minimumTags || `Please select at least ${minimumTags} tags.`;

type TagsFieldProps = {
  readonly value: ReadonlyArray<ResearchTagDataObject>;
  readonly onChange: (tags: ResearchTagDataObject[]) => void;
  readonly onBlur: () => void;
  readonly suggestions: ReadonlyArray<ResearchTagDataObject>;
  readonly customValidationMessage?: string;
  readonly enabled?: boolean;
};

// The tags field of the user profile edit drawers.
const TagsField: React.FC<TagsFieldProps> = ({
  value,
  onChange,
  onBlur,
  suggestions,
  customValidationMessage,
  enabled,
}) => (
  <div css={styles.container}>
    <LabeledMultiSelect
      title="Tags"
      subtitle="(required)"
      description="Select 5 to 10 keywords that best apply to your work."
      placeholder="Search tags"
      values={value.map(({ id, name }) => ({
        label: name,
        value: id,
      }))}
      suggestions={suggestions.map(({ id, name }) => ({
        label: name,
        value: id,
      }))}
      onChange={(selected) =>
        onChange(
          selected.map(({ value: id, label }) => ({
            id,
            name: label,
          })),
        )
      }
      noOptionsMessage={({ inputValue }) =>
        `Sorry, No current tags match "${inputValue}"`
      }
      onBlur={onBlur}
      customValidationMessage={customValidationMessage}
      enabled={enabled}
    />
    <Link href={mailToSupport({ subject: 'New tag' })}>
      Ask ASAP to add a new tag
    </Link>
  </div>
);

export default TagsField;
