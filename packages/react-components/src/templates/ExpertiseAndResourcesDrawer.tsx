import {
  ResearchTagDataObject,
  UserPatchRequest,
  UserResponse,
} from '@asap-hub/model';
import { css } from '@emotion/react';
import { Controller } from 'react-hook-form';

import { Link, Paragraph } from '../atoms';
import { mailToSupport } from '../mail';
import { LabeledMultiSelect, LabeledTextArea } from '../molecules';
import { DrawerSection, EditDrawer } from '../organisms';
import { rem } from '../pixels';
import { noop } from '../utils';

const minimumTags = 5;

const styles = {
  tags: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
  }),
};

type FormValues = {
  expertiseAndResourceDescription: string;
  tags: ResearchTagDataObject[];
};

type ExpertiseAndResourcesDrawerProps = Pick<
  UserResponse,
  'tags' | 'expertiseAndResourceDescription'
> & {
  readonly onSave?: (data: UserPatchRequest) => void | Promise<void>;
  readonly backHref: string;
  readonly suggestions: ReadonlyArray<ResearchTagDataObject>;
};

const ExpertiseAndResourcesDrawer: React.FC<
  ExpertiseAndResourcesDrawerProps
> = ({
  expertiseAndResourceDescription = '',
  tags = [],
  suggestions,
  onSave = noop,
  backHref,
}) => (
  <EditDrawer<FormValues>
    title="Expertise, resources and tags"
    backHref={backHref}
    defaultValues={{ expertiseAndResourceDescription, tags }}
    onSave={(values) =>
      onSave({
        expertiseAndResourceDescription:
          values.expertiseAndResourceDescription.trim(),
        tagIds: values.tags.map(({ id }) => id),
      })
    }
  >
    {({ control, isSaving }) => (
      <DrawerSection>
        <Paragraph noMargin accent="tertiary">
          Help ASAP researchers find you in search results by describing your
          unique expertise, techniques, resources, and tools.
        </Paragraph>
        <Controller
          name="expertiseAndResourceDescription"
          control={control}
          rules={{
            validate: (value) =>
              !!value.trim() || 'Please add your expertise and resources.',
          }}
          render={({ field, fieldState }) => (
            <LabeledTextArea
              title="Expertise and Resources"
              subtitle="(required)"
              tip="Summarize your expertise and resources in one to two sentences."
              placeholder="Example: Randy has years of experience in membrane assembly, vesicular transport, and membrane fusion among organelles of the secretory pathway."
              maxLength={200}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              customValidationMessage={fieldState.error?.message}
              enabled={!isSaving}
            />
          )}
        />
        <Controller
          name="tags"
          control={control}
          rules={{
            validate: (value) =>
              value.length >= minimumTags ||
              `Please select at least ${minimumTags} tags.`,
          }}
          render={({ field, fieldState }) => (
            <div css={styles.tags}>
              <LabeledMultiSelect
                title="Tags"
                subtitle="(required)"
                description="Select 5 to 10 keywords that best apply to your work."
                placeholder="Search tags"
                values={field.value.map(({ id, name }) => ({
                  label: name,
                  value: id,
                }))}
                suggestions={suggestions.map(({ id, name }) => ({
                  label: name,
                  value: id,
                }))}
                onChange={(selected) =>
                  field.onChange(
                    selected.map(({ value, label }) => ({
                      id: value,
                      name: label,
                    })),
                  )
                }
                noOptionsMessage={({ inputValue }) =>
                  `Sorry, No current tags match "${inputValue}"`
                }
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
              <Link href={mailToSupport({ subject: 'New tag' })}>
                Ask ASAP to add a new tag
              </Link>
            </div>
          )}
        />
      </DrawerSection>
    )}
  </EditDrawer>
);

export default ExpertiseAndResourcesDrawer;
