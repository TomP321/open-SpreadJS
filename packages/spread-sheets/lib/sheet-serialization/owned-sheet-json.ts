import { object, type JsonRecord } from '../serialization.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import { clone } from '../primitives.ts';

/**
 * TASK 145: `Workbook.fromJSON` defensive copy of one sheet's JSON. The old code deep-cloned the
 * whole sheet tree; for a big workbook that cloned the entire per-cell table (150 MB of JSON) only
 * to have `worksheetFromJSON` re-materialise every node from it anyway — the single biggest
 * fromJSON cost in the profile — and, worse, the clone DISSOLVED the shared style records that
 * `worksheetToJSON` interns, handing the per-object style caches hundreds of thousands of
 * identical-but-distinct records. The three cell-area subtrees are the only huge ones, and the
 * load path provably neither mutates nor retains them (cell nodes are rebuilt as `copy`, styles
 * are rebuilt as fresh `Style` instances), so a shallow copy of those suffices; every smaller
 * section keeps the full clone. With `ignoreStyle`/`ignoreFormula` the load path DOES delete
 * members inside the area subtrees, so those cases keep cloning them.
 */
export function ownedSheetJSON(raw: unknown, options: SerializationOptions): JsonRecord {
  const json = object(raw);
  const copy: JsonRecord = { ...json };
  const areas = options.ignoreStyle || options.ignoreFormula;
  for (const key of Object.keys(json)) {
    const value = json[key];
    if (value === null || typeof value !== 'object') continue;
    if (!areas && (key === 'data' || key === 'rowHeaderData' || key === 'colHeaderData'))
      copy[key] = Array.isArray(value) ? (value as unknown[]).slice() : { ...(value as JsonRecord) };
    else copy[key] = clone(value);
  }
  return copy;
}
