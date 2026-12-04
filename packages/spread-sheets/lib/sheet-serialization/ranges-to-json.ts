import type { Worksheet } from '../worksheet.ts';
import { serializeValue, type JsonRecord } from '../serialization.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function rangesToJSON(sheet: Worksheet, result: JsonRecord): void {
    // TASK 139 (battery `g1.fill_series_down`, official `defaultData.2..4 = {}`): the trial keeps
    // a per-row default-data node once the fill command has written series cells into the row;
    // empty nodes serialize as `{}` and survive the fill's undo.
    const rowDefaults = sheet.areas.get(VIEW)?.rowDefaults;
    const defaultData: Record<string, unknown> = {};
    if (rowDefaults) // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
    if (rowDefaults) for (const [row, node] of rowDefaults) defaultData[row] = node.tag !== undefined ? { tag: serializeValue(node.tag) } : {};
    result.defaultData = defaultData;
    result.leftCellIndex = sheet.settings.leftCellIndex;
    result.topCellIndex = sheet.settings.topCellIndex;
    for (const [area, key] of [
      [VIEW, 'spans'],
      [SheetArea.rowHeader, 'rowHeaderSpan'],
      [SheetArea.colHeader, 'colHeaderSpan'],
    ] as const) {
      const spans = sheet.area(area).spans;
      if (spans.length)
        result[key] = spans.map((s) => ({
          row: s.row,
          col: s.col,
          rowCount: s.rowCount,
          colCount: s.colCount,
        }));
    }
    result.selections = {
      ...Object.fromEntries(
        sheet.selections.map((s, i) => [
          i,
          { row: s.row, col: s.col, rowCount: s.rowCount, colCount: s.colCount },
        ]),
      ),
      length: sheet.selections.length,
      // TASK 139 (batteries `g3.shape_resize_cmd`/`g3.shape_dragCopy_named` official u1
      // `selections.length = 0` + `activeSelectedRangeIndex = -1 (added)`): the trial's selection
      // record names the active range index once the list is empty; a non-empty list omits it.
      ...(sheet.selections.length ? {} : { activeSelectedRangeIndex: -1 }),
    };
}
