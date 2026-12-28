import { UserPatchRequest, UserResponse } from '@asap-hub/model';
import { css } from '@emotion/react';
import { Control, Controller, useFieldArray, useWatch } from 'react-hook-form';

import { Button, Paragraph } from '../atoms';
import { casTextStyles } from '../cas-tokens.generated';
import { useScrollToAddedField } from '../hooks';
import { plusIcon } from '../icons';
import { LabeledTextArea } from '../molecules';
import { mediaFrom } from '../layout';
import { DrawerSection, EditDrawer } from '../organisms';
import { rem } from '../pixels';
import { textStyle } from '../text';
import { noop } from '../utils';

const maxQuestions = 4;

const styles = {
  biography: css({
    '& textarea': {
      fieldSizing: 'content',
      height: 'auto',
      minHeight: rem(318),
      [mediaFrom.tablet]: {
        minHeight: rem(150),
      },
    },
  }),
  question: css({
    position: 'relative',
  }),
  remove: css({
    position: 'absolute',
    top: 0,
    right: 0,
    '& > button': textStyle(casTextStyles.button.small),
  }),
};

const placeholders = [
  'Example: To what extent do pre-formed fibrils (PFFs) of alpha-synuclein alter neuronal (synaptic) activity prior to neuronal loss?',
  'Example: Is it possible that LRRK3 alters the expression of multiple different miRNAs in different systems?',
];

const requiredMessages = [
  'Please add your first Open Question',
  'Please add your second Open Question',
];

const requiredQuestions = 2;

type FormValues = {
  biography: string;
  questions: { value: string }[];
};

const filled = (value?: string) => !!value?.trim();

type QuestionsProps = {
  readonly control: Control<FormValues>;
  readonly isSaving: boolean;
};

const Questions: React.FC<QuestionsProps> = ({ control, isSaving }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });

  const questions = useWatch({ control, name: 'questions' });
  const { addedFieldRef, addAndScroll } = useScrollToAddedField();
  const count = questions.filter(({ value }) => filled(value)).length;

  return (
    <DrawerSection title={`Open Questions (${count})`}>
      <Paragraph noMargin accent="tertiary">
        Share questions that drive your work or get you out of bed in the
        morning. Help other ASAP researchers get to know you and spark
        discussions and collaborations in the Network!
      </Paragraph>
      {fields.map((item, index) => (
        <Controller
          key={item.id}
          name={`questions.${index}.value`}
          control={control}
          rules={{
            validate: (value) =>
              filled(value) ||
              (requiredMessages[index] ??
                'Please add this open question, or remove it'),
          }}
          render={({ field, fieldState }) => (
            <div css={styles.question} ref={addedFieldRef}>
              <LabeledTextArea
                title={`Open Question ${index + 1}`}
                subtitle={index < requiredQuestions ? '(required)' : undefined}
                placeholder={placeholders[index]}
                maxLength={200}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                customValidationMessage={fieldState.error?.message}
                enabled={!isSaving}
              />
              {index >= requiredQuestions && (
                <span css={styles.remove}>
                  <Button
                    linkStyle
                    enabled={!isSaving}
                    onClick={() => remove(index)}
                  >
                    Remove question
                  </Button>
                </span>
              )}
            </div>
          )}
        />
      ))}
      <div>
        <Button
          small
          noMargin
          enabled={!isSaving && fields.length < maxQuestions}
          onClick={() => addAndScroll(() => append({ value: '' }))}
        >
          {plusIcon}
          Add question
        </Button>
      </div>
    </DrawerSection>
  );
};

type BiographyQuestionsDrawerProps = Pick<
  UserResponse,
  'biography' | 'questions' | 'role'
> & {
  readonly onSave?: (data: UserPatchRequest) => void | Promise<void>;
  readonly backHref: string;
  readonly hideQuestions?: boolean;
};

const BiographyQuestionsDrawer: React.FC<BiographyQuestionsDrawerProps> = ({
  biography = '',
  questions,
  role,
  onSave = noop,
  backHref,
  hideQuestions = false,
}) => {
  const showQuestions = role !== 'Staff' && !hideQuestions;
  const initialQuestions = [
    ...questions,
    ...Array<string>(Math.max(requiredQuestions - questions.length, 0)).fill(
      '',
    ),
  ]
    .slice(0, maxQuestions)
    .map((value) => ({ value }));

  return (
    <EditDrawer<FormValues>
      title="Biography"
      backHref={backHref}
      defaultValues={{ biography, questions: initialQuestions }}
      onSave={(values) =>
        onSave({
          biography: values.biography,
          ...(showQuestions && {
            questions: values.questions
              .map(({ value }) => value.trim())
              .filter(Boolean),
          }),
        })
      }
    >
      {({ control, isSaving }) => (
        <>
          <DrawerSection>
            <Controller
              name="biography"
              control={control}
              rules={{
                validate: (value) =>
                  filled(value) || 'Please add your biography.',
              }}
              render={({ field, fieldState }) => (
                <div css={styles.biography}>
                  <LabeledTextArea
                    title="Biography Details"
                    subtitle="(required)"
                    tip="Summarize your background and highlight any past achievements. Tip: refer to yourself in the third person."
                    placeholder="Example: Randy is a cell biologist whose early work in yeast identified key genes in vesicle transport. He now leads a lab applying these findings to protein spread in human cells."
                    maxLength={1000}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    customValidationMessage={fieldState.error?.message}
                    enabled={!isSaving}
                  />
                </div>
              )}
            />
          </DrawerSection>
          {showQuestions && <Questions control={control} isSaving={isSaving} />}
        </>
      )}
    </EditDrawer>
  );
};

export default BiographyQuestionsDrawer;
