import { ComponentProps } from 'react';
import { css } from '@emotion/react';
import { CRNTagSearchEntities } from '@asap-hub/algolia';

import { MultiSelect } from '../atoms';
import { searchIcon } from '../icons';
import { pageContentControlsStyles } from '../layout';
import { Filter } from '../organisms';
import { rem } from '../pixels';
import { noop } from '../utils';
import TagsPageHeader from './TagsPageHeader';
import PageConstraints from './PageConstraints';

const styles = css({
  display: 'grid',
  gridTemplateColumns: 'auto min-content',
  gridColumnGap: rem(18),
  alignItems: 'center',
  justifySelf: 'center',
  width: '100%',
});

type TagsPageProps = {
  tags: string[];
  loadTags?: ComponentProps<typeof MultiSelect>['loadOptions'];
  setTags: (tags: string[]) => void;
} & Pick<
  ComponentProps<typeof Filter<CRNTagSearchEntities>>,
  'filters' | 'onChangeFilter' | 'filterOptions'
> & { children?: React.ReactNode };

const TagsPage: React.FC<TagsPageProps> = ({
  children,
  tags,
  setTags,
  filters,
  filterOptions,
  onChangeFilter,
  loadTags = noop,
}) => (
  <article>
    <TagsPageHeader />
    <PageConstraints width="content" as="main">
      <div css={pageContentControlsStyles}>
        <div role="search" css={styles}>
          <MultiSelect
            noMargin
            leftIndicator={searchIcon}
            noOptionsMessage={() => 'No results found'}
            loadOptions={loadTags}
            onChange={(items) => setTags(items.map(({ value }) => value))}
            values={tags.map((tag) => ({
              label: tag,
              value: tag,
            }))}
            key={`${tags.join('')},${
              filters ? Array.from(filters) : [].join('')
            }`} // Force re-render to refresh default options. (https://github.com/JedWatson/react-select/discussions/5389)
            placeholder="Search for any tags..."
          />
          <Filter
            filters={filters}
            onChangeFilter={onChangeFilter}
            filterOptions={filterOptions}
          />
        </div>
      </div>
      {children}
    </PageConstraints>
  </article>
);

export default TagsPage;
