import { list, object, type JsonRecord } from '../serialization.ts';
import { ownedSheetJSON } from '../sheet-serialization.ts';

export function sheetSettingsFromJSON(
  raw: unknown,
  options: JsonRecord,
): JsonRecord {
  // The IO parser owns its temporary JSON and can transfer it without a
  // second million-cell object graph. Public fromJSON still copies input —
  // TASK 145: per-section, with the never-retained cell areas copied shallowly.
  const settings = options._ioOwnedData
    ? object(raw)
    : ownedSheetJSON(raw, options);
  if (options.ignoreStyle) {
    delete settings.namedStyles;
    for (const area of ['data', 'rowHeaderData', 'colHeaderData']) {
      const a = object(settings[area]);
      delete object(a.defaultDataNode).style;
      for (const key of ['rowDataArray', 'columnDataArray'])
        for (const node of list(a[key])) if (node) delete object(node).style;
      for (const row of Object.values(object(a.dataTable)))
        for (const node of Object.values(object(row)))
          delete object(node).style;
    }
  }
  if (options.ignoreFormula)
    for (const area of ['data', 'rowHeaderData', 'colHeaderData'])
      for (const row of Object.values(object(object(settings[area]).dataTable)))
        for (const node of Object.values(object(row)))
          delete object(node).formula;
  return settings;
}
