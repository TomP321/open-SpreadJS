import type { FC } from 'react';
import { cellTypeValueGlyph } from './cell-type-value-glyph.tsx';
import { cellTypeControlGlyph } from './cell-type-control-glyph.tsx';

/** Gallery icons for the cell-type tiles: every glyph is drawn by hand (SVG shapes), per the
 *  clean-room rules. Positions/sizes follow the official layout (16px icon left, label right). */
interface CellTypeIconProps { name: string }

export const CellTypeIcon: FC<CellTypeIconProps> = ({ name }) => {
  const stroke = { stroke: "#5b5b5b", strokeWidth: 1, fill: "none" } as const;
  const body = cellTypeValueGlyph(name, stroke) ?? cellTypeControlGlyph(name, stroke);
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
};
