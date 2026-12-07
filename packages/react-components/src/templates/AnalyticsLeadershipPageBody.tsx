import { analytics } from '@asap-hub/routing';
import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import { Dropdown, Headline3, Paragraph, Subtitle } from '../atoms';
import { AnalyticsControls } from '../molecules';
import { rem } from '../pixels';

export type MetricOption = 'working-group' | 'interest-group';

const metricOptions: Record<MetricOption, string> = {
  'working-group': 'Working Group Leadership & Membership',
  'interest-group': 'Interest Group Leadership & Membership',
};

const metricDescription: Record<MetricOption, string> = {
  'working-group':
    'Teams that are currently or have been previously in a leadership or a membership role within a Working Group.',
  'interest-group':
    'Teams that are currently or have been previously in a leadership or a membership role within a Interest Group.',
};

type LeadershipAndMembershipAnalyticsProps = Pick<
  ComponentProps<typeof AnalyticsControls>,
  'currentPage'
> & {
  children: React.ReactNode;
  tags: string[];
  loadTags?: (
    tagsQuery: string,
  ) => Promise<Array<{ label: string; value: string }>>;
  setTags: (tags: string[]) => void;
  metric: MetricOption;
  setMetric: (option: MetricOption) => void;
  exportResults: () => Promise<void>;
};

const metricDropdownStyles = css({
  marginBottom: rem(48),
});

const tableHeaderStyles = css({
  paddingBottom: rem(24),
});

const LeadershipPageBody: React.FC<LeadershipAndMembershipAnalyticsProps> = ({
  children,
  tags,
  setTags,
  loadTags = async () => [],
  currentPage,
  metric,
  setMetric,
  exportResults,
}) => {
  const metricOptionList = (Object.keys(metricOptions) as MetricOption[]).map(
    (value) => ({
      value,
      label: metricOptions[value],
    }),
  );

  return (
    <article>
      <div css={metricDropdownStyles}>
        <Subtitle legacyMargin>Metric</Subtitle>
        <Dropdown
          options={metricOptionList}
          value={metric}
          onChange={setMetric}
          required
        />
      </div>
      <div css={tableHeaderStyles}>
        <Headline3 legacyMargin styleAsHeading={5}>
          {metricOptions[metric]}
        </Headline3>
        <Paragraph>{metricDescription[metric]}</Paragraph>
      </div>
      <AnalyticsControls
        currentPage={currentPage}
        metricOption="team"
        tags={tags}
        loadTags={loadTags}
        setTags={setTags}
        exportResults={exportResults}
        href={analytics({}).leadership({}).metric({ metric }).$}
      />
      {children}
    </article>
  );
};

export default LeadershipPageBody;
