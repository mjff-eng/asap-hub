import {
  Button,
  PageHeader,
  TabLink,
  TabNav,
} from '@asap-hub/react-components';

export default {
  title: 'Templates / Layout / Page Header',
  component: PageHeader,
};

const description =
  'Projects are targeted efforts that translate recommendations into action to advance the PD field.';

const nav = (
  <TabNav>
    <TabLink href="/one">Tab One</TabLink>
    <TabLink href="/two">Tab Two</TabLink>
    <TabLink href="/three">Tab Three</TabLink>
  </TabNav>
);

export const Normal = () => (
  <PageHeader title="Projects" description={description} />
);

export const WithNavigation = () => (
  <PageHeader title="Projects" description={description} nav={nav} />
);

export const WithActions = () => (
  <PageHeader
    title="Analytics"
    description="Explore dashboards related to CRN activities."
    nav={nav}
    actions={
      <Button primary noMargin small>
        Multiple XLSX
      </Button>
    }
  />
);

export const ContentWidth = () => (
  <PageHeader
    title="Projects"
    description={description}
    nav={nav}
    width="content"
  />
);
