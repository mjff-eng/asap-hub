import {
  ResearchTagDataObject,
  UserPatchRequest,
  UserResponse,
} from '@asap-hub/model';
import { Controller } from 'react-hook-form';

import { Paragraph } from '../atoms';
import { LabeledTextArea } from '../molecules';
import { DrawerSection, EditDrawer, TagsField } from '../organisms';
import { validateTags } from '../organisms/TagsField';
import { noop } from '../utils';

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
          rules={{ validate: validateTags }}
          render={({ field, fieldState }) => (
            <TagsField
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              suggestions={suggestions}
              customValidationMessage={fieldState.error?.message}
              enabled={!isSaving}
            />
          )}
        />
      </DrawerSection>
    )}
  </EditDrawer>
);

export default ExpertiseAndResourcesDrawer;
