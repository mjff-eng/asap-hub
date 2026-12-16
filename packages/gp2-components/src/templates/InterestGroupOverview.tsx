import { gp2 } from '@asap-hub/model';
import {
  Card,
  CtaCard,
  ExpandableText,
  Headline3,
  mail,
  Paragraph,
  pixels,
  RichText,
  TagList,
} from '@asap-hub/react-components';
import { css } from '@emotion/react';
import InterestGroupLeadersCard from '../organisms/InterestGroupLeadersCard';
import InterestGroupProjectsCard from '../organisms/InterestGroupProjectsCard';

type InterestGroupOverviewProps = Pick<
  gp2.InterestGroupResponse,
  'description' | 'leaders' | 'projects' | 'tags' | 'contactEmail' | 'active'
>;

const { rem } = pixels;
const { createMailTo } = mail;

const containerStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(32),
});

const contentStyles = css({
  marginTop: rem(24),
});

// An inactive group has no one to contact, so it has no help card.
const InterestGroupOverview: React.FC<InterestGroupOverviewProps> = ({
  description,
  leaders,
  projects,
  tags,
  contactEmail,
  active,
}) => (
  <div css={containerStyles}>
    <Card>
      <Headline3 styleAsHeading={5}>Description</Headline3>
      <div css={contentStyles}>
        <ExpandableText>
          <RichText text={description} />
        </ExpandableText>
      </div>
    </Card>
    <InterestGroupLeadersCard leaders={leaders} active={active} />
    <InterestGroupProjectsCard projects={projects} />
    {tags.length > 0 && (
      <Card>
        <Headline3 styleAsHeading={5}>Tags</Headline3>
        <Paragraph accent="tertiary">
          Explore keywords related to skills, techniques, resources, and tools.
        </Paragraph>
        <div css={contentStyles}>
          <TagList tags={tags.map(({ name }) => name)} />
        </div>
      </Card>
    )}
    {active && (
      <CtaCard
        href={createMailTo(contactEmail)}
        buttonText="Contact"
        displayCopy
      >
        <strong>Have additional questions?</strong>
        <br /> The interest group leaders are here to help.
      </CtaCard>
    )}
  </div>
);

export default InterestGroupOverview;
