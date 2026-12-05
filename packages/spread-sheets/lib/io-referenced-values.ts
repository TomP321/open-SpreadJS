import type {
  ExternalReferenceLike,
  CellMap,
  SheetMap,
} from './io-reference-types.ts';

function sourcesOf(ref: ExternalReferenceLike): {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
  sheetName: string;
}[] {
  const out: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
    sheetName: string;
  }[] = [];
  for (const item of ref.items ?? []) {
    const sources = Array.isArray(item.source) ? item.source : [item.source];
    for (const source of sources) {
      // The legacy reference payload is open; the existing row/col guards validate its required coordinates.
      const info = source as
        | {
            row?: number;
            col?: number;
            rowCount?: number;
            colCount?: number;
            sheetName?: string;
          }
        | undefined;
      if (!info || typeof info.row !== 'number' || typeof info.col !== 'number')
        continue;
      out.push({
        row: info.row,
        col: info.col,
        rowCount: info.rowCount ?? 1,
        colCount: info.colCount ?? 1,
        sheetName: info.sheetName ?? '',
      });
    }
  }
  return out;
}

export function referencedValues(
  ref: ExternalReferenceLike,
  sheetValues: SheetMap,
): SheetMap {
  // Keep only the referenced source ranges (trial returns exactly those).
  const limited: SheetMap = {};
  for (const source of sourcesOf(ref)) {
    const sheet = sheetValues[source.sheetName];
    if (!sheet) continue;
    const rows: CellMap = {};
    for (let row = source.row; row < source.row + source.rowCount; row++) {
      const cells = sheet[String(row)];
      if (!cells) continue;
      for (let col = source.col; col < source.col + source.colCount; col++) {
        const value = cells[String(col)];
        if (value === undefined) continue;
        (rows[String(row)] ??= {})[String(col)] = value;
      }
    }
    if (Object.keys(rows).length)
      limited[source.sheetName] ??= Object.assign(
        {},
        limited[source.sheetName],
        rows,
      );
  }
  return limited;
}
