import { css } from '@emotion/react';
import { useRef, useState } from 'react';
import { v4 as uuidV4 } from 'uuid';

import { colour } from '../colors';
import { chevronDownIcon, chevronUpIcon } from '../icons';
import { rem } from '../pixels';
import LabeledCheckbox from './LabeledCheckbox';
import TooltipInfo from './TooltipInfo';

const sectionStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(8),
  'input, p': {
    marginTop: 0,
    marginBottom: 0,
  },
});

const headerStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: rem(12),
});

const titleWithInfoStyles = css({
  display: 'flex',
  alignItems: 'center',
});

const titleStyles = css({
  color: colour.foreground.primary,
});

const disabledTitleStyles = css({
  color: colour.foreground.disabled,
});

const toggleStyles = css({
  display: 'flex',
  flexShrink: 0,
  padding: 0,
  border: 'none',
  backgroundColor: 'unset',
  cursor: 'pointer',
});

const optionsStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(8),
  paddingLeft: rem(36),
  '&[hidden]': {
    display: 'none',
  },
});

export interface CheckboxSectionOption<V extends string> {
  readonly value: V;
  readonly label: string;
}

interface CheckboxSectionProps<V extends string> {
  readonly title: string;
  readonly info?: string;
  readonly options: ReadonlyArray<CheckboxSectionOption<V>>;
  readonly values: ReadonlySet<V>;
  readonly enabled?: boolean;
  readonly initiallyExpanded?: boolean;
  readonly onToggleOption: (value: V) => void;
  readonly onToggleSection: (selected: boolean) => void;
}

// TODO: deprecate this component as part of the CAS design Accordion ticket
// (https://asaphub.atlassian.net/browse/ASAP-1880) and use Accordion instead.
export default function CheckboxSection<V extends string>({
  title,
  info,
  options,
  values,
  enabled = true,
  initiallyExpanded = true,
  onToggleOption,
  onToggleSection,
}: CheckboxSectionProps<V>): ReturnType<React.FC> {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const id = useRef(uuidV4());
  const panelId = `checkbox-section-${id.current}`;

  const selectedCount = options.filter(({ value }) => values.has(value)).length;
  const allSelected = options.length > 0 && selectedCount === options.length;

  return (
    <div css={sectionStyles}>
      <div css={headerStyles}>
        <div css={titleWithInfoStyles}>
          <LabeledCheckbox
            wrapLabel={false}
            groupName={id.current}
            title={
              <strong css={enabled ? titleStyles : disabledTitleStyles}>
                {title}
              </strong>
            }
            enabled={enabled}
            checked={allSelected}
            indeterminate={selectedCount > 0 && !allSelected}
            onSelect={() => onToggleSection(!allSelected)}
          />
          {info ? <TooltipInfo>{info}</TooltipInfo> : null}
        </div>
        <button
          type="button"
          css={toggleStyles}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? chevronUpIcon : chevronDownIcon}
        </button>
      </div>
      <div id={panelId} hidden={!expanded} css={optionsStyles}>
        {options.map(({ value, label }) => (
          <LabeledCheckbox
            key={value}
            wrapLabel={false}
            groupName={id.current}
            title={label}
            enabled={enabled}
            checked={values.has(value)}
            onSelect={() => onToggleOption(value)}
          />
        ))}
      </div>
    </div>
  );
}
