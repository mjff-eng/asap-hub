import { css } from '@emotion/react';
import { ReactNode, useId, useState } from 'react';
import { flushSync } from 'react-dom';

import { chevronDownIcon, chevronUpIcon } from '../icons';
import { rem } from '../pixels';
import { headlineStyles } from '../text';

const styles = {
  heading: css(headlineStyles[5], { margin: 0 }),
  toggle: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(16),
    width: '100%',
    margin: 0,
    padding: `${rem(16)} 0`,
    border: 'none',
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
  }),
  icon: css({
    display: 'flex',
    flexShrink: 0,
    svg: {
      width: rem(24),
      height: rem(24),
    },
  }),
  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: rem(24),
    paddingBottom: rem(24),
  }),
};

type CollapsibleSectionProps = {
  readonly title: string;
  readonly expanded?: boolean;
  readonly children: ReactNode;
};

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  children,
  ...props
}) => {
  const [expanded, setExpanded] = useState(Boolean(props.expanded));
  const contentID = useId();

  function onInvalidCapture() {
    // Fields stay mounted while collapsed, so an invalid one is hidden when the form validates.
    // Expand synchronously so the browser can focus it and show its message.
    if (!expanded) flushSync(() => setExpanded(true));
  }

  return (
    <section onInvalidCapture={onInvalidCapture}>
      <h3 css={styles.heading}>
        <button
          type="button"
          css={styles.toggle}
          aria-expanded={expanded}
          aria-controls={contentID}
          onClick={() => setExpanded(!expanded)}
        >
          {title}
          <span aria-hidden css={styles.icon}>
            {expanded ? chevronUpIcon : chevronDownIcon}
          </span>
        </button>
      </h3>
      <div id={contentID} hidden={!expanded} css={expanded && styles.content}>
        {children}
      </div>
    </section>
  );
};

export default CollapsibleSection;
