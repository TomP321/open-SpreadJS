import type { Worksheet } from '../worksheet.ts';
import type { AreaData, CellData, SerializationOptions } from '../sheet-common.ts';
import { object, serializeValue, styleToJSON, type JsonRecord } from '../serialization.ts';

export function cellTableToJSON(sheet: Worksheet, data: AreaData, options: SerializationOptions, styleCache: WeakMap<object, Record<string, unknown>>): JsonRecord {
      const table: JsonRecord = {};
      // TASK 119: per-area serialised-style memo (see `styleCache` above).
      // TASK 145: the cell walk uses the raw streams instead of `cells.entries()` — the generic
      // stream wrapped every plain numeric cell in a fresh `{ value }` object (≈1M allocations
      // per big export) that the node loop then unpacked again; numeric-only cells (the store
      // guarantees no other members) build their `{ value }` node directly, and the metadata
      // stream hands out the stored cell objects unchanged. Stream order equals `entries()`;
      // `Object.entries(cell)` became `Object.keys` + index (no per-cell pair arrays).
      const emitCell = (r: number, c: number, cell: CellData): void => {
        const node: JsonRecord = {};
        for (const property of Object.keys(cell)) {
          // CellData's own enumerable fields include dynamically loaded JSON members.
          const value = (cell as Record<string, unknown>)[property];
          switch (true) {
            case property === 'style': {
              // TASK 119: `styleCache` shares one record per source `Style` object (and `undefined`
              // members are dropped, exactly like the final tree pass used to drop them).
              if (!options.ignoreStyle) {
                const sj = styleToJSON(cell.style, styleCache);
                if (sj !== undefined) node.style = sj;
              }
              break;
            }
            case property === 'formula':
              if (!options.ignoreFormula && value !== undefined) node.formula = value;
              break;
            case property === 'validator':
              // Validators are serialised once per range in sheet.validations.
              break;
            case property === 'tag' && value === null:
              /* TASK 144 (battery `clear`/`clearAll`: `tag` official=(missing) ours=null): a
               * cleared cell ANSWERS null from getTag() (TASK 134 `A.clear_tag`) but the trial
               * never serialises the null tag — the key stays absent. */
              break;
            default: {
              const sv = serializeValue(value);
              if (sv !== undefined) node[property] = sv;
            }
          }
        }
        if (options._ioArrayInfo && node.formula && !node.arrayInfo) {
          const spill = sheet.calcEngine?.getSpillRange?.(sheet, r, c);
          if (cell.arrayFormula) node.arrayInfo = { row: r, col: c, ...cell.arrayFormula };
          else if (spill) node.arrayInfo = { row: r, col: c, rowCount: spill.r2 - r + 1, colCount: spill.c2 - c + 1, isDynamicArray: true };
        }
        if (Object.keys(node).length) {
          const row = object(table[r]);
          // TASK 119: the node is fully serialised (style via the cache, every other member via
          // `serializeValue`) — the row goes into `doneTables` below so the tree pass ends here.
          row[c] = node;
          table[r] = row;
        }
      };
      data.cells.forEachNumericValue((r, c, value) => {
        const row = object(table[r]);
        row[c] = { value };
        table[r] = row;
      });
      data.cells.forEachCell(emitCell);
      return table;
}
