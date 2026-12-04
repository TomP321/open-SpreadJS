import type { AreaData, CellData } from '../sheet-common.ts';
import { object, deserializeValue, styleFromJSON, type JsonRecord } from '../serialization.ts';
import type { Style } from '../primitives.ts';
import type { SharedGroups } from './shared-groups.ts';
import { expandSharedFormula } from '../sheet-shared-formulas.ts';

export function cellsFromJSON(data: AreaData, raw: JsonRecord, styleFromRecord: (record: object) => Style, sharedGroups: SharedGroups): void {
      /* TASK 119: 1M times per big import, the per-key loop below asks the generic value
       * deserialiser about `value`/`formula` — a plain string that is not a `/OADate(…)` marker
       * needs none of it, so it is copied straight over (the same fast path
       * `deserializeValue` grew in TASK 119). */
      const plainText = (v: unknown): v is string =>
        typeof v === 'string' && (v.charCodeAt(0) !== 47 || v.charCodeAt(1) !== 79);
      for (const [r, row] of Object.entries(object(raw.dataTable)))
        for (const [c, node] of Object.entries(object(row))) {
          // TASK 119: the `style` subtree is re-materialised by `styleFromJSON` below — running the
          // generic (deep-cloning) value deserialiser over it too doubled the per-cell import work.
          const src = object(node);
          let cell: CellData;
          // These deserialized records carry CellData members without a static schema.
          if (src.typeName === 'SparklineExValue') cell = deserializeValue(node) as CellData;
          else {
            // TASK 119: a cell node is a handful of keys; the plain-text ones (99 % of the values
            // of a text-heavy sheet) are copied over without touching the deep deserialiser.
            // TASK 145: for-in instead of `Object.keys(src)` — the parsed nodes are plain objects,
            // so no key array is allocated per cell (≈1M per big load, GC pressure in the profile).
            const copy: Record<string, unknown> = {};
            for (const key in src) {
              if (key === 'style') continue;
              const v = src[key];
              copy[key] = plainText(v) ? v : deserializeValue(v);
            }
            // Dynamic keys were copied using the cell-record decoding rules above.
            cell = copy as CellData;
          }
          const srcStyle = src.style;
          if (srcStyle !== undefined) {
            if (typeof srcStyle === 'object' && srcStyle !== null) {
              // TASK 119: materialise ONE Style instance per source style record. In-workbook
              // mutation goes through copy-on-write (_setStyleProperty clones first), so sharing is
              // invisible — but it collapses the 1M styleFromJSON+font-parse calls of a big import
              // into one per distinct format and lets the renderer's style caches hit.
              // TASK 145: equality now also extends across content-equal but distinct record
              // objects (see `styleContentCache` above).
              cell.style = styleFromRecord(srcStyle);
            } else cell.style = styleFromJSON(srcStyle);
          }
          if (cell.formula !== undefined && typeof cell.formula === 'object') {
            // The on-disk shared-formula record overloads the runtime formula slot.
            const group = sharedGroups.get(String((cell.formula as JsonRecord).si));
            const text = group && expandSharedFormula(group.text, group.baseRow, group.baseColumn, +r, +c);
            if (text) cell.formula = text;
            else delete cell.formula;
          }
          data.cells.setFresh(+r, +c, cell);
        }
}
