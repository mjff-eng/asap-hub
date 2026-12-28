import {
  ResearchTagDataObject,
  UserPatchRequest,
  UserResponse,
} from '@asap-hub/model';
import { Controller } from 'react-hook-form';

import { Paragraph } from '../atoms';
import { DrawerSection, EditDrawer, TagsField } from '../organisms';
import { validateTags } from '../organisms/TagsField';
import { noop } from '../utils';

type FormValues = {
  tags: ResearchTagDataObject[];
};

type TagsDrawerProps = Pick<UserResponse, 'tags'> & {
  readonly onSave?: (data: UserPatchRequest) => void | Promise<void>;
  readonly backHref: string;
  readonly suggestions: ReadonlyArray<ResearchTagDataObject>;
};

// Used instead of the Expertise and Resources drawer for Team ASAP members.
const TagsDrawer: React.FC<TagsDrawerProps> = ({
  tags = [],
  suggestions,
  onSave = noop,
  backHref,
}) => (
  <EditDrawer<FormValues>
    title="Tags"
    backHref={backHref}
    defaultValues={{ tags }}
    onSave={(values) => onSave({ tagIds: values.tags.map(({ id }) => id) })}
  >
    {({ control, isSaving }) => (
      <DrawerSection>
        <Paragraph noMargin accent="tertiary">
          Add keywords related to your skills, techniques, resources and tools.
          They will appear on your profile.
        </Paragraph>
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

export default TagsDrawer;
