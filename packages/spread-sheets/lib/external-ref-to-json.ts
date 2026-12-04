import type { ExternalReferenceEntry } from './external-refs.ts';

export function externalReferencesToJSON(list: ExternalReferenceEntry[]): Record<string, unknown> | undefined {
    if (!list.length) return undefined;
    const out: Record<string, unknown> = {};
    list.forEach((entry, position) => {
      const sheets = [...new Set([...entry.sheetNames, ...entry.values.keys()])];
      const data: Record<string, unknown> = {};
      for (const sheetName of sheets) {
        const rows = entry.values.get(sheetName);
        if (!rows || !rows.size) {
          data[sheetName] = { isNew: true };
          continue;
        }
        const record: Record<string, unknown> = {};
        for (const [row, cells] of [...rows].sort((a, b) => a[0] - b[0])) {
          const line: Record<string, unknown> = {};
          for (const [col, value] of [...cells].sort((a, b) => a[0] - b[0])) line[String(col)] = value;
          record[String(row)] = line;
        }
        data[sheetName] = record;
      }
      out[String(position + 1)] = {
        option: { name: entry.name, path: entry.path },
        sheetNames: sheets,
        data,
      };
    });
    return out;
}
