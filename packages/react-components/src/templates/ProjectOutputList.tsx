import { ComponentProps } from 'react';
import AlgoliaHit from '../atoms/AlgoliaHit';

import {
  ResultList,
  ProjectOutputCard,
  ProjectOutputListCard,
} from '../organisms';
import type { ProjectOutput } from '../molecules';
import type { OriginProjectLocationState } from '../utils';
import { LibraryIcon } from '../icons';
import { colour } from '../colors';

const RESULT_LIST_ICON = <LibraryIcon color={colour.neutral[900]} />;

type ProjectOutputListProps = Omit<
  ComponentProps<typeof ResultList>,
  'children'
> & {
  readonly researchOutputs: ReadonlyArray<ProjectOutput>;
  readonly listViewHref: string;
  readonly cardViewHref: string;
  showTags?: boolean;
  linkState?: OriginProjectLocationState;
} & Pick<ComponentProps<typeof AlgoliaHit>, 'algoliaQueryId'>;

const ProjectOutputList: React.FC<ProjectOutputListProps> = ({
  researchOutputs,
  algoliaQueryId,
  showTags = true,
  linkState,
  ...cardListProps
}) => (
  <div>
    <ResultList icon={RESULT_LIST_ICON} {...cardListProps}>
      {cardListProps.isListView ? (
        <ProjectOutputListCard
          algoliaQueryId={algoliaQueryId}
          researchOutputs={researchOutputs}
          showTags={showTags}
          linkState={linkState}
        />
      ) : (
        researchOutputs.map((output, index) => (
          <AlgoliaHit
            key={output.id}
            index={index}
            algoliaQueryId={algoliaQueryId}
            objectId={output.id}
          >
            <ProjectOutputCard
              {...output}
              showTags={showTags}
              linkState={linkState}
            />
          </AlgoliaHit>
        ))
      )}
    </ResultList>
  </div>
);
export default ProjectOutputList;
