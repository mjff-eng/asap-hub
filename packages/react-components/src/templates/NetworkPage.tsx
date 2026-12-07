import NetworkPageControls, {
  NetworkPageControlsProps,
} from './NetworkPageControls';
import NetworkPageHeader from './NetworkPageHeader';
import PageConstraints from './PageConstraints';

const NetworkPage: React.FC<
  NetworkPageControlsProps & { children?: React.ReactNode }
> = ({ children, ...props }) => (
  <article>
    <NetworkPageHeader searchQuery={props.searchQuery} />
    <PageConstraints width="content" as="main">
      <NetworkPageControls {...props} />
      {children}
    </PageConstraints>
  </article>
);

export default NetworkPage;
