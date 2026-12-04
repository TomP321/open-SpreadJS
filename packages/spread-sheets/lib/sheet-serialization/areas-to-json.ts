import type { Worksheet } from '../worksheet.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import { type JsonRecord } from '../serialization.ts';
import { designerSerializationMode } from '../serialization-mode.ts';
import { coalesceSharedFormulas } from '../sheet-shared-formulas.ts';
import { cellTableToJSON } from './cell-table.ts';
import { areaStylesToJSON } from './area-styles.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function areasToJSON(sheet: Worksheet, result: JsonRecord, options: SerializationOptions, doneTables: Set<object>): JsonRecord | undefined {
    let sharedFormulas: JsonRecord | undefined;
    // TASK 119: cell styles repeat millions of times in a big sheet; the serialised record of
    // each distinct source Style object is built once and handed out shared (toJSON consumers
    // treat it as read-only) — the export profile showed 11% re-serialising the same styles.
    const styleCache = new WeakMap<object, Record<string, unknown>>();
    // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
    for (const [area, key] of [
      [VIEW, 'data'],
      [SheetArea.rowHeader, 'rowHeaderData'],
      [SheetArea.colHeader, 'colHeaderData'],
    ] as const) {
      const data = sheet.area(area),
        serialized: JsonRecord = {};
      const table = cellTableToJSON(sheet, data, options, styleCache);
      if (Object.keys(table).length) {
        serialized.dataTable = table;
        doneTables.add(table);
        // Trial parity (TASK 75): equal relative formula patterns coalesce into
        // sheet-level `sharedFormulas` groups, members serialise as `{si: n}`.
        if (area === VIEW && !options.ignoreFormula && designerSerializationMode()) {
          sharedFormulas = coalesceSharedFormulas(table);
        }
      }
      areaStylesToJSON(sheet, data, serialized, options, styleCache, doneTables);
      result[key] = serialized;
    }
    return sharedFormulas;
}
