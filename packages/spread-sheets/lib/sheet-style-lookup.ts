import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { Style } from './primitives.ts';
import { getStyle } from './sheet-style-storage.ts';
import { getDefaultStyle } from './sheet-style-default.ts';
import { getActualStyle } from './sheet-style-actual.ts';

export function _tableStyleAt(sheet: Worksheet, row: number, col: number): Style | null {    for (const table of sheet.tables.all()) {
      const style = table._styleFor(row, col);
      if (style) return style;
    }
    return null;
}

/**
 * TASK 90 round 2 (`.probe/t90/rangefont-r1.json` / `rangefont2-r1.json`, measured on the trial):
 * the `CellRange.themeFont()` accessor getter does NOT return the resolved actual-style member -
 * it returns the RAW `themeFont` of the MOST SPECIFIC style level in the cascade that DEFINES one
 * (cell own with a named-style reference resolved, then row, then column, then the area default),
 * whatever that value is: the built-in default style's `'Body'` is reported even when the resolved
 * actual style drops themeFont (a cell font with an explicit family), and a non-string stored value
 * round-trips verbatim (the trial's own `getActualStyle` throws on such a value; ours tolerates
 * it). Falls back to the resolved value when no level defines the member.
 */
export function _themeFontRaw(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
  const levels: (Style | null)[] = [
    row === -1 && col === -1 ? null : getStyle(sheet, row, col, area),
    row >= 0 ? getStyle(sheet, row, -1, area) : null,
    col >= 0 ? getStyle(sheet, -1, col, area) : null,
    getDefaultStyle(sheet, area),
  ];
  for (const style of levels) {
    const value = style?.themeFont;
    if (value !== undefined) return value;
  }
  return getActualStyle(sheet, row, col, area).themeFont;
}
export function getStyleName(sheet: Worksheet, row: number, col: number, area = VIEW): string | null | undefined {
    // The trial keeps the applied named-style reference: a raw string stored on the cell/row/column
    // (or, when a Style object was assigned, its `parentName`).
    const data = sheet.area(area);
    const raw =
      row === -1 && col === -1
        ? data.defaultStyle
        : row === -1
          ? data.colStyles.get(col)
          : col === -1
            ? data.rowStyles.get(row)
            : sheet.cell(row, col, area)?.style;
    if (typeof raw === 'string') return raw;
    const style = raw as Style | undefined | null;
    if (!style) return null;
    // Trial: the applied named style's own `name` is reported; a plain Style object without a
    // name reports `undefined` (TASK 46 probe).
    return typeof style.name === 'string' ? style.name : undefined;
}
