import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { Style, getFont } from './primitives.ts';
import { coordinate, _worksheetDataChanged } from './sheet-common.ts';

/** TASK 134: depth counter >0 while a core-internal command implementation runs;
 *  those write merged plain style records (see the `setStyle` guard). */
let lenientStyleWrites = 0;
export function lenientStyleWriteScope<T>(fn: () => T): T {
  lenientStyleWrites++;
  try {
    return fn();
  } finally {
    lenientStyleWrites--;
  }
}

export function getStyle(sheet: Worksheet, row: number, col: number, area = VIEW): Style | null {
    coordinate(row, true);
    coordinate(col, true);
    if (row === -1 && col === -1) return sheet.getDefaultStyle(area);
    const data = sheet.areas.get(area);
    const style =
      row === -1 && col === -1
        ? data?.defaultStyle
        : row === -1
          ? data?.colStyles.get(col)
          : col === -1
            ? data?.rowStyles.get(row)
            : sheet.cell(row, col, area)?.style;
    if (typeof style === 'string') {
      // The trial resolves a named-style reference to the style itself: the returned Style
      // carries the named style's assigned members plus its `name`/`parentName` (TASK 46 probe).
      let named: Style | undefined = sheet.getNamedStyle(style);
      if (!named) {
        try { named = sheet.parent?.getNamedStyle(style); } catch { named = undefined; }
      }
      // TASK 134 battery 3 (`batt3.namedRemove`, official probe `namedRemove`): once the named
      // style is gone the reference resolves to NO style — `getStyle` answers null (while
      // `getStyleName` keeps reporting the raw reference). The trial does not synthesize a
      // dangling child style.
      if (!named) return null;
      const copy = Object.assign(new Style(), named);
      // TASK 79: `font` lives on the prototype, so Object.entries above misses it — carry the
      // exact composed/raw shorthand through the setter (last, so the parsed parts re-check).
      const namedFont = getFont(named);
      if (namedFont !== undefined) copy.font = namedFont;
      return copy;
    }
    return style ?? null;
}

export function setStyle(sheet: Worksheet, row: number, col: number, style: Style | null, area = VIEW): void {
    coordinate(row, true);
    coordinate(col, true);
    // TASK 134 (`A.setStyle_plain`): the trial IGNORES a value that is not a `Style`
    // instance (a plain record leaves the cell answering no style at all). Internal
    // writers either construct `new Style()` (the Designer uses `setStyleRecord`) or
    // run inside `lenientStyleWriteScope` (the core's own command implementations).
    if (style === undefined || (style !== null && !(style instanceof Style) && !lenientStyleWrites)) return;
    const data = sheet.area(area),
      old = sheet.getStyle(row, col, area);
    if (row === -1 && col === -1) {
      data.defaultStyle = style ?? new Style();
      delete data.omitDefaultNode; // TASK 139: writing the default node brings it back into the JSON
    } else if (row === -1 || col === -1) {
      const map = row === -1 ? data.colStyles : data.rowStyles,
        index = row === -1 ? col : row;
      if (style) map.set(index, style);
      else map.delete(index);
    } else {
      if (style) {
        // TASK 79: create the cell record already holding the style — a `{}` plus a
        // later `cell.style =` add allocates a slackened backing store and an extra
        // map transition per styled cell (the 100k-styles benchmark profiled it).
        const store = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache.cells : data.cells;
        const cell = store.get(row, col);
        if (cell) cell.style = style;
        else store.set(row, col, { style });
      } else {
        const cell = sheet.ensure(row, col, area);
        delete cell.style;
        sheet.prune(row, col, area);
      }
    }
    // TASK 134 battery 6 (`batt6.setStyle`): the trial announces the style write with a
    // `WorksheetDataChanged` of type `style` before the `CellChanged`.
    _worksheetDataChanged(sheet, 'style');
    sheet.changed(row, col, area, '[styleinfo]', old ?? undefined, style ?? undefined);
}
