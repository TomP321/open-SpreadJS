import type { CellRange } from '../range.ts';
import { styleProperties } from '../primitives.ts';

export function installRangeStyleAccessors(
  CellRange: typeof import('../range.ts').CellRange,
): void {
  for (const key of styleProperties) {
    // The trial's CellRange does not expose the `apply*` merge flags as accessors (TASK 46 probe;
    // they are also absent from the d.ts CellRange contract).
    if (key.startsWith('apply')) continue;
    Object.defineProperty(CellRange.prototype, key, {
      configurable: true,
      writable: true,
      value: function (this: CellRange, value?: unknown): unknown {
        if (!arguments.length) {
          // TASK 90 round 2: `themeFont()` follows the trial's raw cascade walk, not the resolved
          // actual style (`.probe/t90/rangefont2-r1.json`: reports the default style's 'Body' even
          // when the cell font names an explicit family, and round-trips the stored value verbatim).
          if (key === 'themeFont')
            return this.sheet._themeFontRaw(this.row, this.col, this.sheetArea);
          // TASK 138: the actual style carries no `autoFormatter` (trial), so the range accessor reads the cell's own style.
          if (key === 'autoFormatter')
            return this.sheet.getStyle(this.row, this.col, this.sheetArea)
              ?.autoFormatter;
          return this.sheet.getActualStyle(this.row, this.col, this.sheetArea)[
            key
          ];
        }
        this._each(
          (r, c) =>
            this.sheet._setStyleProperty(r, c, key, value, this.sheetArea),
          true,
        );
        return this;
      },
    });
  }
}
