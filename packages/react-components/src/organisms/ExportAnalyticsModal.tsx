import { css } from '@emotion/react';
import {
  AwardTypeOption,
  metricsExportMap,
  MetricExportKeys,
  TimeRangeOption,
  timeRangeOptions,
  warningMessageByTimeRange,
} from '@asap-hub/model';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { menuTransitionMs } from '../layout';
import {
  CheckboxSection,
  Drawer,
  FormSection,
  LabeledCheckboxGroup,
  LabeledDropdown,
} from '../molecules';
import { rem, remUnit } from '../pixels';
import Toast from './Toast';

const contentStyles = css({
  paddingTop: remUnit(24),
  paddingBottom: remUnit(24),
  display: 'flex',
  flexFlow: 'column',
  gap: 32,
});

const sectionsStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(20),
});

type IsVisible = (currentTimeRange: TimeRangeOption) => boolean;

const alwaysVisible: IsVisible = () => true;

const whenLastYearOrSinceLaunch: IsVisible = (currentTimeRange) =>
  currentTimeRange === 'last-year' || currentTimeRange === 'all';

const whenSinceLaunch: IsVisible = (currentTimeRange) =>
  currentTimeRange === 'all';

type ExportOption = {
  value: string;
  label: string;
  isVisible: IsVisible;
};

type ExportSection = {
  title: string;
  info?: string;
  options: ReadonlyArray<ExportOption>;
};

const metricOption = (
  value: MetricExportKeys,
  isVisible: IsVisible,
): ExportOption => ({
  value,
  label: metricsExportMap[value],
  isVisible,
});

const isMetricKey = (value: string): value is MetricExportKeys =>
  value in metricsExportMap;

const AWARD_PREFIX = 'award:';
const toAwardCheckboxValue = (awardType: string) =>
  `${AWARD_PREFIX}${awardType}`;

const getSections = (
  awardTypes: ReadonlyArray<AwardTypeOption>,
): ExportSection[] => [
  {
    title: 'Resource & Data Sharing',
    options: [
      metricOption('user-productivity', alwaysVisible),
      metricOption('team-productivity', alwaysVisible),
    ],
  },
  {
    title: 'Collaboration',
    options: [
      metricOption('user-collaboration-within', alwaysVisible),
      metricOption('user-collaboration-across', alwaysVisible),
      metricOption('team-collaboration-within', alwaysVisible),
      metricOption('team-collaboration-across', alwaysVisible),
      metricOption('preliminary-data-sharing', whenLastYearOrSinceLaunch),
    ],
  },
  {
    title: 'Leadership & Membership',
    info: 'Leadership & Membership metrics can only be exported with their current status.',
    options: [
      metricOption('wg-leadership', whenSinceLaunch),
      metricOption('ig-leadership', whenSinceLaunch),
    ],
  },
  {
    title: 'Awards',
    options: awardTypes.map(({ value, label }) => ({
      value: toAwardCheckboxValue(value),
      label,
      isVisible: whenLastYearOrSinceLaunch,
    })),
  },
  {
    title: 'Engagement',
    options: [
      metricOption('engagement', alwaysVisible),
      metricOption('attendance', whenLastYearOrSinceLaunch),
    ],
  },
  {
    title: 'Open Science',
    options: [
      metricOption('preprint-compliance', whenLastYearOrSinceLaunch),
      metricOption('publication-compliance', whenLastYearOrSinceLaunch),
    ],
  },
];

const getVisibleSections = (
  sections: ReadonlyArray<ExportSection>,
  timeRange: TimeRangeOption | undefined,
): ExportSection[] =>
  sections
    .map((section) => ({
      ...section,
      options: section.options.filter(
        ({ isVisible }) => !timeRange || isVisible(timeRange),
      ),
    }))
    .filter(({ options }) => options.length > 0);

export type ExportAnalyticsModalData = {
  timeRange: TimeRangeOption;
  metrics: Set<MetricExportKeys>;
  awards: ReadonlyArray<AwardTypeOption>;
};

type ExportAnalyticsFormData = {
  timeRange: TimeRangeOption;
  selection: Set<string>;
};

type ExportAnalyticsModalProps = {
  onDismiss: () => void;
  onDownload: (
    timeRange: ExportAnalyticsModalData['timeRange'],
    metrics: ExportAnalyticsModalData['metrics'],
    awards: ExportAnalyticsModalData['awards'],
  ) => Promise<void>;
  awardTypes?: ReadonlyArray<AwardTypeOption>;
};
const ExportAnalyticsModal: React.FC<ExportAnalyticsModalProps> = ({
  onDismiss,
  onDownload,
  awardTypes = [],
}) => {
  const [open, setOpen] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (open) return undefined;
    // Let the drawer slide out before the parent unmounts it.
    const timeout = setTimeout(onDismiss, menuTransitionMs);
    return () => clearTimeout(timeout);
  }, [open, onDismiss]);

  const methods = useForm<ExportAnalyticsFormData>({
    mode: 'onBlur',
    defaultValues: {
      timeRange: undefined,
      selection: new Set(),
    },
  });

  const dataRange = useMemo(
    () =>
      Object.entries(timeRangeOptions).map(([value, label]) => ({
        value,
        label,
      })),
    [],
  );

  const sections = useMemo(() => getSections(awardTypes), [awardTypes]);

  const {
    control,
    formState: { isSubmitting },
    watch,
    getValues,
    setValue,
  } = methods;

  const selectedTimeRange = watch('timeRange') as TimeRangeOption | undefined;
  const selection = watch('selection');
  const visibleSections = getVisibleSections(sections, selectedTimeRange);

  const isExportEnabled = !!selectedTimeRange && selection.size > 0;

  const setSelected = (values: ReadonlyArray<string>, selected: boolean) => {
    const newSelection = new Set(getValues('selection'));
    values.forEach((value) => {
      if (selected) {
        newSelection.add(value);
      } else {
        newSelection.delete(value);
      }
    });
    setValue('selection', newSelection);
  };

  const removeSelectionHiddenBy = (timeRange: TimeRangeOption) => {
    const visibleValues = new Set(
      getVisibleSections(sections, timeRange).flatMap(({ options }) =>
        options.map(({ value }) => value),
      ),
    );
    setValue(
      'selection',
      new Set(
        [...getValues('selection')].filter((value) => visibleValues.has(value)),
      ),
    );
  };

  const handleExport = async () => {
    const timeRange = getValues('timeRange');
    const selected = getValues('selection');
    setIsDownloading(true);
    await onDownload(
      timeRange,
      new Set([...selected].filter(isMetricKey)),
      awardTypes.filter(({ value }) =>
        selected.has(toAwardCheckboxValue(value)),
      ),
    );
    setIsDownloading(false);
    setOpen(false);
  };

  const isProcessing = isSubmitting || isDownloading;

  return (
    <Drawer
      open={open}
      title="Download Multiple XLSX"
      onClose={() => setOpen(false)}
      action={{
        label: isDownloading ? 'Exporting...' : 'Download XLSX',
        onClick: handleExport,
        enabled: isExportEnabled && !isProcessing,
        loading: isDownloading,
      }}
    >
      <form css={contentStyles}>
        <FormSection>
          <div css={css({ display: 'flex', flexFlow: 'column', gap: 16 })}>
            <Controller
              name="timeRange"
              control={control}
              rules={{
                required: 'Please select an option.',
              }}
              render={({ field: { value, onChange } }) => (
                <LabeledDropdown
                  name="Time Range"
                  title="Select data range"
                  subtitle="(required)"
                  description="Select the type that matches your output the best to unlock metrics."
                  options={dataRange}
                  required
                  enabled={!isProcessing}
                  placeholder="Choose a data range"
                  value={value ?? ''}
                  onChange={(newValue) => {
                    onChange(newValue);
                    removeSelectionHiddenBy(newValue as TimeRangeOption);
                  }}
                />
              )}
            />
            {selectedTimeRange &&
              warningMessageByTimeRange[selectedTimeRange] && (
                <Toast accent="warning" rounded borderless>
                  {warningMessageByTimeRange[selectedTimeRange]}
                </Toast>
              )}
          </div>
        </FormSection>
        <FormSection>
          <LabeledCheckboxGroup
            title="Select metrics to download"
            subtitle="(required)"
            description="You need to select at least one metric."
          >
            <div css={sectionsStyles}>
              {visibleSections.map(({ title, info, options }) => (
                <CheckboxSection
                  key={title}
                  title={title}
                  info={info}
                  options={options}
                  values={selection}
                  enabled={!isProcessing && !!selectedTimeRange}
                  onToggleOption={(value) =>
                    setSelected([value], !getValues('selection').has(value))
                  }
                  onToggleSection={(selected) =>
                    setSelected(
                      options.map(({ value }) => value),
                      selected,
                    )
                  }
                />
              ))}
            </div>
          </LabeledCheckboxGroup>
        </FormSection>
      </form>
    </Drawer>
  );
};

export default ExportAnalyticsModal;
