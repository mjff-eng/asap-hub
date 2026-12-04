import { ComponentProps } from 'react';
import { NewsFrequency, newsFrequency } from '@asap-hub/model';

import { pageContentControlsStyles } from '../layout';
import { SearchAndFilter } from '../organisms';
import { Option } from '../organisms/CheckboxGroup';
import NewsPageHeader from './NewsPageHeader';
import PageConstraints from './PageConstraints';

const newsFilters = [
  { title: 'TYPE OF NEWS' },
  ...newsFrequency.map(
    (frequency): Option<NewsFrequency> => ({
      label: frequency,
      value: frequency,
    }),
  ),
];

type NewsPageProps = Pick<
  ComponentProps<typeof SearchAndFilter>,
  'filters' | 'onChangeFilter' | 'onChangeSearch' | 'searchQuery'
> & {
  children?: React.ReactNode;
};

const NewsPage: React.FC<NewsPageProps> = ({
  children,
  filters,
  onChangeFilter,
  onChangeSearch,
  searchQuery,
}) => (
  <article>
    <NewsPageHeader />
    <PageConstraints width="content" as="main">
      <div css={pageContentControlsStyles}>
        <SearchAndFilter
          onChangeSearch={onChangeSearch}
          searchPlaceholder="Enter news title, keyword, ..."
          searchQuery={searchQuery}
          onChangeFilter={onChangeFilter}
          filterOptions={newsFilters}
          filters={filters}
        />
      </div>
      {children}
    </PageConstraints>
  </article>
);

export default NewsPage;
