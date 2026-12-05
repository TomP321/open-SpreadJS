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
  /** Risolve lo slot del tema per l'area come stile del foglio; non legge le sostituzioni personalizzate degli stili dell'area. */
  getStyle(pivotArea: IPivotArea): Style | undefined;
  /** Aggiunge una sostituzione dello stile per le celle corrispondenti e riscrive il report. */
  setStyle(pivotArea: IPivotArea, style: Style): void;
}
