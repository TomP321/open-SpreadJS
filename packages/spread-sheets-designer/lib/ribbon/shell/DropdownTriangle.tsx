import type { FC } from 'react';

/** The small filled drop-down caret (drawn with CSS borders, so it follows the text colour). */
export const DropdownTriangle: FC = () => (
  <span className="gc-designer-ribbon-list-triangle" aria-hidden="true" />
);
