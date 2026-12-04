import type { Worksheet } from '../worksheet.ts';
import type { AreaData, CellData } from '../sheet-common.ts';
import { Style } from '../primitives.ts';
import { CellStore } from '../structures.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function area(sheet: Worksheet, area = VIEW): AreaData {
    // TASK 134 (probes `set_bad_area`, `get_bad_area`, `gettext_bad_area`, `setstyle_bad_area`):
    // the trial has exactly the four sheet areas; any other `area` argument crashes it with a
    // TypeError on the missing internal area record.
    if (!Number.isInteger(area) || area < 0 || area > 3)
      throw new TypeError('Cannot read properties of undefined (reading cells)');
    let data = sheet.areas.get(area);
    if (area === VIEW && data) {
      sheet.viewCellStore = data.cells;
      sheet.viewAreaCache = data;
    }
    if (!data) {
      const defaultStyle = new Style();
      defaultStyle.themeFont = 'Body';
      sheet.areas.set(
        area,
        (data = {
          cells: new CellStore(),
          rowStyles: new Map(),
          colStyles: new Map(),
          defaultStyle,
          spans: [],
        }),
      );
      if (area === VIEW) {
        sheet.viewCellStore = data.cells;
        sheet.viewAreaCache = data;
      }
    }
    return data;
}

export function cell(sheet: Worksheet, row: number, col: number, area = VIEW): CellData | undefined {
    if (area === VIEW && sheet.viewAreaCache) return sheet.viewAreaCache.cells.peek(row, col);
    return sheet.areas.get(area)?.cells.peek(row, col);
}

export function ensure(sheet: Worksheet, row: number, col: number, area = VIEW): CellData {
    const data = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache : sheet.area(area);
    let cell = data.cells.get(row, col);
    if (!cell) data.cells.set(row, col, (cell = {}));
    return cell;
}

export function prune(sheet: Worksheet, row: number, col: number, area = VIEW): void {
    const cell = sheet.areas.get(area)?.cells.peek(row, col);
    if (cell && !Object.keys(cell).length) sheet.area(area).cells.set(row, col, undefined);
}

export function _viewCellStore(sheet: Worksheet, ): CellStore<CellData> | undefined {
    return sheet.viewCellStore;
}

export function _tag(sheet: Worksheet, argc: number, value?: unknown): unknown {
    if (!argc) return sheet.area().tag;
    sheet.area().tag = value;
    return sheet;
}

export function _usedRange(sheet: Worksheet): { row: number; col: number } {
    let row = 0, col = 0;
    for (const [r, c, cell] of sheet.area().cells.entries()) if (cell.value != null || cell.formula) { row = Math.max(row, r); col = Math.max(col, c); }
    return { row, col };
}
