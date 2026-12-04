import type { Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { fillLoadedNulls } from './loaded-nulls.ts';

export function axesToJSON(sheet: Worksheet, result: JsonRecord): void {
    // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
    for (const [axis, key] of [
      [sheet.rows, 'rows'],
      [sheet.cols, 'columns'],
      [sheet.headerCols, 'rowHeaderColInfos'],
      [sheet.headerRows, 'colHeaderRowInfos'],
    ] as const) {
      const entries = new Map<number, JsonRecord>(axis.entries()),
        meta = sheet.metadata.get(axis);
      if (meta) for (const [i, value] of meta) entries.set(i, { ...entries.get(i), ...value });
      /* Trial (TASK 75 r3 probe): rows/columns hidden by an outline collapse are NOT
       * serialised as `visible: false` — the outline entry's `viewCollapsed` restores the
       * hidden state on load (see Outline.fromJSON). */
      if (key === 'rows' || key === 'columns') {
        const outline = key === 'rows' ? sheet.rowOutlines : sheet.columnOutlines;
        for (const [i, v] of [...entries]) {
          if (v.visible === false && outline.isCollapsed(i)) {
            delete v.visible;
            if (!Object.keys(v).length) entries.delete(i);
          }
        }
      }
      // TASK 132 (trial `t132-j1/s3`): data bindings serialize into the `columns`
      // entries as `{name, displayName, formatter, visible, cellType}` — never the
      // data itself.
      if (key === 'columns' && sheet.boundColumns.size) {
        for (const [i, column] of sheet.boundColumns) {
          const entry: JsonRecord = { ...(entries.get(i) ?? {}) };
          entry.name = column.name;
          if (column.displayName !== undefined) entry.displayName = column.displayName;
          if (column.formatter !== undefined) entry.formatter = column.formatter;
          if (column.visible !== undefined) entry.visible = column.visible;
          if (typeof column.size === 'number' && entry.size === undefined) entry.size = column.size;
          if (column.cellType) {
            // Bound cell types implement the serialization protocol structurally.
            const type = column.cellType as { typeName?: string; toJSON?(): unknown };
            entry.cellType = type.toJSON ? type.toJSON() : { typeName: type.typeName };
          }
          entries.set(i, entry);
        }
      }
      if (entries.size) {
        const array: unknown[] = [];
        /* TASK 144 (battery `insertSheetColumns`: `columns.0` official=(missing) ours=null):
         * the trial's array keeps real HOLES for the shifted, property-less columns —
         * norm()'s `map` SKIPS holes, so its snapshot reports `undefined` there while an
         * explicit null (or an own `undefined` property) reports null. Extend the length
         * but never assign the empty slots — EXCEPT at the indices a LOADED file spelled
         * as `null` (`official-model.json` writes `rows: [null, {size:28}, …]`), which the
         * trial keeps as real null members and re-serialises as null (see `loadedNullSlotSet`). */
        for (const [i, v] of entries) {
          if (v === null || v === undefined) {
            if (array.length <= i) array.length = i + 1;
            continue;
          }
          array[i] = v;
        }
        fillLoadedNulls(sheet, axis, array);
        result[key] = array;
      }
    }
}
