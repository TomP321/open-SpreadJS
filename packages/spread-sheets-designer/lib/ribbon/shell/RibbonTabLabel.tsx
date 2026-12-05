import type { FC } from 'react';

/** Tab caption plus a hidden bold copy: the tab keeps the width of its selected (bold) weight, so selecting never shifts neighbours. */
export const RibbonTabLabel: FC<{ text: string; contextual?: boolean }> = ({
  text,
  contextual,
}) => (
  <>
    {text}
    <span
      className="gc-designer-ribbon-tab-placeholder"
      data-text={text}
      data-contextual={contextual ? 'true' : undefined}
      aria-hidden="true"
    />
  </>
);
