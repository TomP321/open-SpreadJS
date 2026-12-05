import type { Worksheet } from '../worksheet.ts';
import { PivotSource } from './types.ts';
import type { ResolvedSource } from './source-model.ts';
import { parseRangeRef, indexToLetters } from './source-reference.ts';
/** Resolve the source string against the pivot sheet's workbook. */
export function resolveSource(
  sheet: Worksheet,
  source: PivotSource | undefined,
): ResolvedSource {
  const descriptor =
    typeof source === 'string' ? { source } : (source ?? { source: '' });
  const ref = String(descriptor.source ?? '');
  const autoRefresh = descriptor.autoRefresh ?? false;
  const trimmed = ref.replace(/^=/, '');
  const host = sheet.parent;

  // 1. bound table name (any sheet of the workbook)
  if (host && (ref.startsWith('=') || !ref.includes('!'))) {
    for (const candidate of host.sheets) {
      if (!candidate || typeof candidate.tables?.findByName !== 'function')
        continue;
      const table = candidate.tables.findByName(trimmed);
      if (table) {
        const range = table.range();
        const read = readRange(
          candidate,
          range.row,
          range.col,
          range.rowCount,
          range.colCount,
        );
        return {
          ref: '=' + trimmed,
          ...read,
          autoRefresh,
          sourceSheet: candidate,
          range: { ...range },
        };
      }
    }
  }

  // 2. Sheet!A1:D10 / A1:D10 (current sheet); the `=` prefix (trial form
  // "=Data!$A$1:$F$5") is accepted for ranges too and normalised away.
  const parsed = parseRangeRef(trimmed);
  if (parsed) {
    const target = parsed.sheet
      ? (host?.getSheetFromName?.(unquoteSheetName(parsed.sheet)) ?? sheet)
      : sheet;
    const sheetName = target.name();
    const read = readRange(
      target,
      parsed.row,
      parsed.col,
      parsed.rowCount,
      parsed.colCount,
    );
    return {
      ref: `${sheetName}!${indexToLetters(parsed.col)}${parsed.row + 1}:${indexToLetters(parsed.col + parsed.colCount - 1)}${parsed.row + parsed.rowCount}`,
      ...read,
      autoRefresh,
      sourceSheet: target,
      range: {
        row: parsed.row,
        col: parsed.col,
        rowCount: parsed.rowCount,
        colCount: parsed.colCount,
      },
    };
  }
  throw new Error(`Invalid pivot source: ${ref}`);
}

function unquoteSheetName(name: string): string {
  const t = name.trim();
  return t.startsWith("'") && t.endsWith("'") ? t.slice(1, -1) : t;
}

function readRange(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
) {
  const grid: unknown[][] = [];
  for (let r = 0; r < rowCount; r++) {
    const line: unknown[] = [];
    for (let c = 0; c < colCount; c++)
      line.push(sheet.getValue(row + r, col + c));
    grid.push(line);
  }
  const header = (grid.shift() ?? []).map((cell, i) =>
    cell == null || cell === '' ? `Column${i + 1}` : String(cell),
  );
  return { fields: header, rows: grid };
}
