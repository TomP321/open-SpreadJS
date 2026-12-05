import type {
  ExternalReferenceStore,
  ExternalSheetValues,
} from './external-refs.ts';

export function externalReferencesFromJSON(
  store: ExternalReferenceStore,
  record: unknown,
): void {
  if (!record || typeof record !== 'object') return;
  // The workbook JSON uses numeric string keys with open reference records.
  const references = record as Record<string, Record<string, unknown>>;
  const keys = Object.keys(record)
    .filter((key) => /^\d+$/.test(key))
    .sort((a, b) => Number(a) - Number(b));
  for (const key of keys) {
    const item = references[key];
    if (!item || typeof item !== 'object') continue;
    // The optional settings object is part of the open serialized reference.
    const option = (item.option ?? {}) as Record<string, unknown>;
    const name = typeof option.name === 'string' ? option.name : '';
    if (!name) continue;
    const entry = store.register(
      name,
      typeof option.path === 'string' ? option.path : '',
    );
    // Serialized sheet names have a string element type; preserve legacy values unchanged.
    for (const sheetName of Array.isArray(item.sheetNames)
      ? (item.sheetNames as string[])
      : [])
      if (!entry.sheetNames.includes(sheetName))
        entry.sheetNames.push(sheetName);
    const data = item.data;
    if (!data || typeof data !== 'object') continue;
    const sheetEntries: [string, unknown][] = Object.entries(data);
    for (const [sheetName, value] of sheetEntries) {
      if (!sheetName || !value || typeof value !== 'object') continue;
      if (!entry.sheetNames.includes(sheetName))
        entry.sheetNames.push(sheetName);
      const rows: ExternalSheetValues = new Map();
      const rowEntries: [string, unknown][] = Object.entries(value);
      for (const [rowKey, rowValue] of rowEntries) {
        const rowIndex = Number(rowKey);
        if (
          !Number.isFinite(rowIndex) ||
          !rowValue ||
          typeof rowValue !== 'object'
        )
          continue;
        const cells = new Map<number, unknown>();
        const cellEntries: [string, unknown][] = Object.entries(rowValue);
        for (const [colKey, cell] of cellEntries) {
          const colIndex = Number(colKey);
          if (!Number.isFinite(colIndex)) continue;
          cells.set(colIndex, cell);
        }
        if (cells.size) rows.set(rowIndex, cells);
      }
      if (rows.size) entry.values.set(sheetName, rows);
    }
  }
}
