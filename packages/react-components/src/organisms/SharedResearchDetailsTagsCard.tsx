import { ResearchOutputResponse } from '@asap-hub/model';
import { css } from '@emotion/react';

import { RichText, TagList, colour } from '..';
import {
  Card,
  Divider,
  Headline2,
  Headline3,
  Paragraph,
  TextEditor,
} from '../atoms';
import { rem, remUnit, unitlessLineHeight } from '../pixels';

type SharedResearchDetailsTagsCardProps = Pick<
  ResearchOutputResponse,
  'description' | 'descriptionMD' | 'shortDescription' | 'changelog'
> & {
  tags: string[];
  displayDescription: boolean;
};

const SharedResearchDetailsTagsCard: React.FC<
  SharedResearchDetailsTagsCardProps
> = ({
  tags,
  description = '',
  descriptionMD = '',
  displayDescription,
  shortDescription,
  changelog,
}) => (
  <Card
    overrideStyles={css({
      display: 'flex',
      flexDirection: 'column',
      gap: rem(24),
    })}
  >
    {shortDescription && (
      <div>
        <div css={{ marginBottom: rem(16) }}>
          <Headline3 styleAsHeading={5}>Short Description</Headline3>
        </div>
        <Paragraph noMargin accent="tertiary">
          {shortDescription}
        </Paragraph>
      </div>
    )}
    {shortDescription && displayDescription && <Divider />}

    {displayDescription && (
      <div>
        <div css={{ marginBottom: rem(16) }}>
          <Headline3 styleAsHeading={5}>Description</Headline3>
        </div>
        <TextEditor
          id="description"
          value={descriptionMD}
          enabled={false}
          isMarkdown
          editorStyles={css({
            fontSize: remUnit(16),
            letterSpacing: '0.1px',
            color: colour.foreground.tertiary,
            lineHeight: unitlessLineHeight(16, 24),
          })}
        ></TextEditor>
        {descriptionMD === '' && <RichText poorText text={description} />}
      </div>
    )}

    {(shortDescription || displayDescription) && changelog && <Divider />}

    {changelog && (
      <div>
        <div css={{ marginBottom: rem(16) }}>
          <Headline3 styleAsHeading={5}>Changelog</Headline3>
        </div>
        <Paragraph noMargin accent="tertiary">
          {changelog}
        </Paragraph>
      </div>
    )}
    {displayDescription && !!tags.length && <Divider />}
    {!!tags.length && (
      <>
        <Headline2 legacyMargin styleAsHeading={5}>
          Tags
        </Headline2>
        <div
          css={{
            marginTop: rem(12),
            marginBottom: rem(24),
          }}
        >
          <Paragraph noMargin accent="tertiary">
            Explore keywords related to skills, techniques, resources, and
            tools.
          </Paragraph>
        </div>
        <TagList tags={tags} />
      </>
    )}
  </Card>
);
export default SharedResearchDetailsTagsCard;
