import { Range } from '../primitives.ts';
import { type Worksheet } from '../worksheet.ts';
import { engineOf } from './api-context.ts';

/** A `Range` carrying the sheet a formula reference points to (output of `formulaToRanges`). */
export interface FormulaRange extends Range {
  sheetName?: string;
}

/**
 * Resolve formula references against an attached worksheet.
 * @param baseRow Zero-based reference origin row.
 * @param baseCol Zero-based reference origin column.
 * @returns Ranges with zero-based coordinates and an additional sheetName; empty without a calculation engine.
 */
export function formulaToRanges(
  sheet: Worksheet,
  formula: string,
  baseRow = 0,
  baseCol = 0,
): Range[] {
  const engine = engineOf(sheet);
  if (!engine) return [];
  return engine.formulaRanges(formula, sheet, baseRow, baseCol).map((area) => {
    // Like the reference build: the returned object is a Range plus the name of
    // the sheet the reference points to (read back by `resolveContextSheet`).
    const range: FormulaRange = new Range(area.r1, area.c1, area.r2 - area.r1 + 1, area.c2 - area.c1 + 1);
    range.sheetName = area.sheet.name();
    return range;
  });
}
