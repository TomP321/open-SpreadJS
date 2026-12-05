import { obj } from './common.ts';
import { readXlsx } from './xlsx.ts';
// GC.Spread.Sheets.IO.getPartialValues del core delega la decodifica binaria XLSX
// a questo pacchetto tramite l'hook interno esposto dal core (TASK 44 punto 3; comportamento
// del riferimento osservato in `.probe/api-sweep-probe.mjs`, segmento `io2`).
export const IO_PARSER_HOOK = Symbol.for('@sheetsmith/io-file-parser');
interface PartialRef {
  items?: { source?: unknown }[];
}
export async function partialValuesParser(
  file: Blob | File,
  refs: PartialRef[],
): Promise<Record<string, Record<string, Record<string, unknown>>>> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { json } = readXlsx(bytes, {});
  const needed = new Set<string>();
  // I riferimenti ai valori parziali dell'host includono un nome foglio opzionale nella sorgente.
  for (const ref of refs)
    for (const item of ref.items ?? [])
      for (const source of Array.isArray(item.source)
        ? item.source
        : [item.source]) {
        const name = (source as { sheetName?: string } | undefined)?.sheetName;
        if (name) needed.add(name);
      }
  const out: Record<string, Record<string, Record<string, unknown>>> = {};
  const sheets = obj(json.sheets);
  for (const key of Object.keys(sheets)) {
    const sheet = obj(sheets[key]);
    const name = String(sheet.name ?? '');
    if (!needed.has(name)) continue;
    const rows: Record<string, Record<string, unknown>> = {};
    const table = obj(obj(sheet.data).dataTable);
    for (const r of Object.keys(table)) {
      const rowObj = obj(table[r]);
      for (const c of Object.keys(rowObj)) {
        const cell = obj(rowObj[c]);
        if (cell.value !== undefined) (rows[r] ??= {})[c] = cell.value;
      }
    }
    out[name] = rows;
  }
  return out;
}
