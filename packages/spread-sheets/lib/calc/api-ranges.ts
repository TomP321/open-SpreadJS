import { Range } from '../primitives.ts';
import { type Worksheet } from '../worksheet.ts';
import { engineOf } from './api-context.ts';

/** A `Range` carrying the sheet a formula reference points to (output of `formulaToRanges`). */
export interface FormulaRange extends Range {
  sheetName?: string;
}

/**
 * Risolve i riferimenti di una formula rispetto a un foglio collegato.
 * @param {number} [baseRow] - Riga di origine del riferimento a partire da zero.
 * @param {number} [baseCol] - Colonna di origine del riferimento a partire da zero.
 * @returns {Range[]} - Intervalli con coordinate a partire da zero e proprietà aggiuntiva sheetName; array vuoto in assenza di un motore di calcolo.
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
    const range: FormulaRange = new Range(
      area.r1,
      area.c1,
      area.r2 - area.r1 + 1,
      area.c2 - area.c1 + 1,
    );
    range.sheetName = area.sheet.name();
    return range;
  });
}
