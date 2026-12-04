import type { ExternalReferenceStore, ExternalSheetValues } from './external-refs.ts';

export function externalReferencesFromJSON(store: ExternalReferenceStore, record: unknown): void {
    if (!record || typeof record !== 'object') return;
    const keys = Object.keys(record as Record<string, unknown>)
      .filter((key) => /^\d+$/.test(key))
      .sort((a, b) => Number(a) - Number(b));
    for (const key of keys) {
      const item = (record as Record<string, Record<string, unknown>>)[key];
      if (!item || typeof item !== 'object') continue;
      const option = (item.option ?? {}) as Record<string, unknown>;
      const name = typeof option.name === 'string' ? option.name : '';
      if (!name) continue;
      const entry = store.register(name, typeof option.path === 'string' ? option.path : '');
      for (const sheetName of Array.isArray(item.sheetNames) ? (item.sheetNames as string[]) : [])
        if (!entry.sheetNames.includes(sheetName)) entry.sheetNames.push(sheetName);
      const data = item.data;
      if (!data || typeof data !== 'object') continue;
      for (const [sheetName, value] of Object.entries(data as Record<string, unknown>)) {
        if (!sheetName || !value || typeof value !== 'object') continue;
        if (!entry.sheetNames.includes(sheetName)) entry.sheetNames.push(sheetName);
        const rows: ExternalSheetValues = new Map();
        for (const [rowKey, rowValue] of Object.entries(value as Record<string, unknown>)) {
          const rowIndex = Number(rowKey);
          if (!Number.isFinite(rowIndex) || !rowValue || typeof rowValue !== 'object') continue;
          const cells = new Map<number, unknown>();
          for (const [colKey, cell] of Object.entries(rowValue as Record<string, unknown>)) {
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
