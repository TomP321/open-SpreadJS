import type { IPivotArea } from './types.ts';
import type { Style } from '../primitives.ts';
import { getBuiltInTheme, paletteOf } from './pivot-table-style-utils.ts';
import { slotForArea } from './pivot-table-area-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotStyleApiMethods = {
  getStyle(pivotArea: IPivotArea): Style | undefined {
    const theme = this.themeObject ?? getBuiltInTheme(this.themeKey);
    if (!theme) return undefined;
    const slot = slotForArea(pivotArea);
    const style = slot ? theme._style(slot) : undefined;
    if (!style) return undefined;
    return style._toSheetStyle(paletteOf(this.sheet));
  },
  setStyle(pivotArea: IPivotArea, style: Style): void {
    this.customStyles.push({ pivotArea, style });
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotStyleApiApi {
  /** Resolves the theme slot for the area as a worksheet style; does not read back custom area overrides. */
  getStyle(pivotArea: IPivotArea): Style | undefined;
  /** Appends a style override for matching cells and rewrites the report. */
  setStyle(pivotArea: IPivotArea, style: Style): void;
}
