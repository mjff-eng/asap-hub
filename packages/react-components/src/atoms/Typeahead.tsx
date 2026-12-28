import { css } from '@emotion/react';
import {
  createContext,
  createRef,
  FC,
  TextareaHTMLAttributes,
  useContext,
  useState,
} from 'react';
import {
  components,
  InputActionMeta,
  GroupBase,
  InputProps,
} from 'react-select';
import AsyncCreatable from 'react-select/async-creatable';
import Creatable from 'react-select/creatable';
import { colour } from '../colors';
import { useValidation, validationMessageStyles } from '../form';
import { dropdownChevronIcon } from '../icons';
import { loadingImage } from '../images';
import { rem } from '../pixels';
import { reactSelectStyles } from '../select';
import { noop } from '../utils';

interface TypeaheadOption {
  value: string;
  label: string;
}

const containerStyles = css({
  flexBasis: '100%',
  minWidth: 0,
});

const DropdownIndicator: FC = () => dropdownChevronIcon;
const LoadingIndicator: FC = () => (
  <div
    css={{
      display: 'flex',
      width: rem(24),
      height: rem(24),
      backgroundImage: `url(${loadingImage})`,
      backgroundSize: 'cover',
    }}
  />
);

const InputContext = createContext<
  ReturnType<typeof useValidation>['validationTargetProps'] &
    Pick<TypeaheadProps, 'required' | 'maxLength'>
>({
  ref: createRef(),
  onBlur: noop,
  onInvalid: noop,
});
const inputContainerStyles = css({
  gridArea: '1 / 1 / 2 / 3',
  display: 'grid',
  minWidth: 0,
  margin: '0 2px',
  '::after': {
    content: 'attr(data-value) " "',
    gridArea: '1 / 1',
    visibility: 'hidden',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
});
const inputStyles = css({
  gridArea: '1 / 1',
  boxSizing: 'border-box',
  width: '100%',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
  outline: 0,
  resize: 'none',
  overflow: 'hidden',
  background: 'transparent',
  font: 'inherit',
  color: colour.foreground.primary,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

const Input = ({
  innerRef,
  isDisabled,
  value,
  onBlur: onSelectBlur,
  isHidden,
  inputClassName,
  type,
  clearValue,
  cx,
  getStyles,
  getClassNames,
  getValue,
  hasValue,
  isMulti,
  isRtl,
  options,
  selectOption,
  selectProps,
  setValue,
  theme,
  ...textareaProps
}: InputProps<TypeaheadOption, false, GroupBase<TypeaheadOption>>) => {
  const { ref, onBlur, ...inputProps } = useContext(InputContext);
  const setRef = (element: HTMLTextAreaElement | null) => {
    const input = element as unknown as HTMLInputElement | null;
    ref.current = input;
    innerRef?.(input);
  };
  return (
    <div css={inputContainerStyles} data-value={value ?? ''}>
      <textarea
        {...(textareaProps as unknown as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        {...(inputProps as unknown as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        css={inputStyles}
        rows={1}
        value={value}
        disabled={isDisabled}
        autoComplete="off"
        onBlur={(event) => {
          const inputEvent =
            event as unknown as React.FocusEvent<HTMLInputElement>;
          onSelectBlur?.(inputEvent);
          onBlur(inputEvent);
        }}
        ref={setRef}
      />
    </div>
  );
};

type TypeaheadProps = {
  readonly customValidationMessage?: string;
  readonly getValidationMessage?: Parameters<typeof useValidation>[1];

  readonly id?: string;
  readonly enabled?: boolean;

  readonly required?: boolean;
  readonly maxLength?: number;

  readonly value: string;
  readonly onChange?: (newValue: string) => void;
  readonly onBlur?: () => void;
} & (
  | {
      readonly suggestions: ReadonlyArray<string>;
      readonly loadOptions?: never;
    }
  | {
      readonly suggestions?: never;
      readonly loadOptions: (newValue?: string) => Promise<string[]>;
    }
);

const Typeahead: FC<TypeaheadProps> = ({
  customValidationMessage = '',
  getValidationMessage,

  id,
  enabled = true,
  required = false,
  maxLength,

  value,
  onChange = noop,
  onBlur,
  ...rest
}) => {
  const [inputValue, setInputValue] = useState(value);

  const { validationMessage, validationTargetProps } =
    useValidation<HTMLInputElement>(
      customValidationMessage,
      getValidationMessage,
    );
  const onNewValue = (newValue: string) => {
    setInputValue(newValue);
    onChange(newValue);
    // Hack to re-validate once the selected value has been put in the state of the input field
    setTimeout(validationTargetProps.onBlur, 0);
  };

  const commonProps = {
    inputId: id,
    isDisabled: !enabled,
    value: { value, label: value },
    inputValue,
    loading: true,
    placeholder: 'Start Typing…',
    noOptionsMessage: () => null,
    tabSelectsValue: false,
    controlShouldRenderValue: false,
    components: {
      DropdownIndicator,
      Input: Input as typeof components.Input,
      LoadingIndicator,
    },
    styles: reactSelectStyles(!!validationMessage),
    onBlur,
    onChange: (option: TypeaheadOption | null) => {
      const newValue = option?.value || '';
      onNewValue(newValue);
    },
    onInputChange: (newInputValue: string, { action }: InputActionMeta) => {
      switch (action) {
        case 'input-change':
          onNewValue(newInputValue.replace(/\s*[\r\n]+\s*/g, ' '));
          break;
      }
    },
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'Enter' ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      !(event.target instanceof HTMLTextAreaElement)
    ) {
      return;
    }
    event.preventDefault();
    event.target.form?.requestSubmit();
  };
  return (
    <div css={containerStyles} onKeyDown={onKeyDown}>
      <InputContext.Provider
        value={{ ...validationTargetProps, required, maxLength }}
      >
        {rest.suggestions ? (
          <Creatable<TypeaheadOption, false, GroupBase<TypeaheadOption>>
            {...commonProps}
            options={rest.suggestions.map((suggestion) => ({
              value: suggestion,
              label: suggestion,
            }))}
          />
        ) : (
          <AsyncCreatable<TypeaheadOption, false, GroupBase<TypeaheadOption>>
            {...commonProps}
            defaultOptions
            cacheOptions
            loadingMessage={() => null}
            isValidNewOption={() => false}
            loadOptions={async (newValue) =>
              (await rest.loadOptions(newValue)).map((suggestion) => ({
                label: suggestion,
                value: suggestion,
              }))
            }
          />
        )}
      </InputContext.Provider>
      <div css={validationMessageStyles}>{validationMessage}</div>
    </div>
  );
};

export default Typeahead;
