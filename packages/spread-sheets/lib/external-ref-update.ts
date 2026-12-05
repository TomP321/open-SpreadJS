import type {
  ExternalReferenceStore,
  ExternalSheetValues,
} from './external-refs.ts';

export function updateExternalReference(
  store: ExternalReferenceStore,
  name: string,
  payload: unknown,
  filePath: string | null | undefined,
  merge: boolean,
): boolean {
  const entry = store.find(name);
  if (!entry) return false;
  if (filePath && filePath !== entry.path) return false;
  if (filePath) entry.path = filePath;
  if (!payload || typeof payload !== 'object') return false;
  // The update contract accepts a dynamic map keyed by sheet name.
  const record = payload as Record<string, unknown>;
  // A workbook JSON payload is not a value block; the trial loads values from
  // the file itself, which needs a file system this build does not have.
  if (Array.isArray(record.sheets)) return false;
  for (const [sheetName, value] of Object.entries(record)) {
    const rows: ExternalSheetValues = merge
      ? (entry.values.get(sheetName) ?? new Map())
      : new Map();
    if (Array.isArray(value)) {
      value.forEach((row, rowIndex) => {
        if (!Array.isArray(row)) return;
        const cells = merge
          ? (rows.get(rowIndex) ?? new Map())
          : new Map<number, unknown>();
        row.forEach((cell, colIndex) => {
          if (cell === undefined) return;
          cells.set(colIndex, cell);
        });
        if (cells.size) rows.set(rowIndex, cells);
      });
    } else if (value && typeof value === 'object') {
      const rowEntries: [string, unknown][] = Object.entries(value);
      for (const [rowKey, rowValue] of rowEntries) {
        const rowIndex = Number(rowKey);
        if (
          !Number.isFinite(rowIndex) ||
          !rowValue ||
          typeof rowValue !== 'object'
        )
          continue;
        const cells = merge
          ? (rows.get(rowIndex) ?? new Map())
          : new Map<number, unknown>();
        const cellEntries: [string, unknown][] = Object.entries(rowValue);
        for (const [colKey, cell] of cellEntries) {
          const colIndex = Number(colKey);
          if (!Number.isFinite(colIndex) || cell === undefined) continue;
          cells.set(colIndex, cell);
        }
        if (cells.size) rows.set(rowIndex, cells);
      }
    } else continue;
    entry.values.set(sheetName, rows);
    if (!entry.sheetNames.includes(sheetName)) entry.sheetNames.push(sheetName);
  }
  return true;
}
