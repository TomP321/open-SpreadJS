import type { DesignerApi as Designer } from '../designer-api.ts';
import { columnIndex, sheetRef, columnName } from './reference-address.ts';
import { activeSheet, selectionBounds } from '../commands/base.ts';

/**
 * Normalize a user-typed source ("A1:F5", "Data!A1:F5", "=Data!$A$1:$F$5",
 * "sourceData") to the trial's canonical form: `=Sheet!$A$1:$F$5` for ranges,
 * `=table` for table names. Returns null when the text is not a valid source.
 */
export function normalizeSourceRef(d: Designer, text: string): string | null {
  const raw = String(text ?? '').trim();
  if (!raw) return null;
  const body = raw.startsWith('=') ? raw.slice(1).trim() : raw;
  // Table name (no colon, not a bare cell reference): keep `=table`.
  if (
    /^[A-Za-z_][A-Za-z0-9_.]*$/.test(body) &&
    !/^\$?[A-Za-z]{1,3}\$?\d+$/.test(body)
  ) {
    const wb = d.getWorkbook();
    for (let i = 0; i < wb.getSheetCount(); i++) {
      for (const table of wb.getSheet(i).tables.all())
        if (table.name() === body) return `=${body}`;
    }
    return null;
  }
  const match =
    /^(?:(.+)!)?\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?$/.exec(
      body,
    );
  if (!match) return null;
  const c1 = columnIndex(match[2]!),
    r1 = Number(match[3]) - 1;
  const c2 = match[4] ? columnIndex(match[4]) : c1;
  const r2 = match[5] ? Number(match[5]) - 1 : r1;
  if (Number.isNaN(c1) || Number.isNaN(c2) || r1 < 0 || r2 < 0) return null;
  const sheetName = match[1]
    ? match[1].replace(/^'|'$/g, '').replace(/''/g, "'")
    : activeSheet(d).name();
  /* TASK 109 (trial): a single-cell source stays collapsed — the trial's Change Data Source
   * prefills `=Data!$B$2`, not `=Data!$B$2:$B$2`. */
  if (c1 === c2 && r1 === r2)
    return `=${sheetRef(sheetName)}!$${columnName(c1)}$${r1 + 1}`;
  return `=${sheetRef(sheetName)}!$${columnName(c1)}$${r1 + 1}:$${columnName(c2)}$${r2 + 1}`;
}

/**
 * The trial's default range text of the Create dialog: the active cell as
 * `=Sheet!$B$2`, or the surrounding table name when it sits inside one.
 */
export function defaultSourceRef(d: Designer): string {
  const sheet = activeSheet(d);
  const bounds = selectionBounds(sheet);
  const { row, col } = bounds;
  for (const table of sheet.tables.all()) {
    const range = table.range();
    /* TASK 109: the trial prints the bare table name (no `=`, no sheet prefix). */
    if (
      row >= range.row &&
      row < range.row + range.rowCount &&
      col >= range.col &&
      col < range.col + range.colCount
    )
      return table.name();
  }
  /* TASK 109 (measured on the trial through the Create PivotTable dialog): the editor prefills
   * the SELECTION verbatim — `=Data!$A$1:$F$5` for A1:F5, `=Data!$C$3` for a single cell. */
  const from = `$${columnName(Math.max(0, col))}$${Math.max(0, row) + 1}`;
  const to = `$${columnName(Math.max(0, col) + bounds.colCount - 1)}$${Math.max(0, row) + bounds.rowCount}`;
  const single = bounds.rowCount === 1 && bounds.colCount === 1;
  return `=${sheetRef(sheet.name())}!${from}${single ? '' : `:${to}`}`;
}

/* ------------------------------------------------------------ dialogs ---- */

/** Create-dialog validation: the range must resolve (the trial blocks OK). */
export function validatePivotSource(
  d: Designer,
  data: Record<string, unknown>,
): boolean {
  const ref = String(data.range ?? '').trim();
  return ref.length > 0 && normalizeSourceRef(d, ref) !== null;
}
