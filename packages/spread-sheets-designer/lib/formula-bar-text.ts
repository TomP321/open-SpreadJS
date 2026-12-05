import { GC as core } from '@mescius/spread-sheets';
import {
  extendView,
  sheetsNamespace,
  type SheetInternals,
} from './core-internals.ts';

/**
 * TASK 91: what the bar shows for a cell — the formula with its leading `=` (the trial colours
 * the references like the cell editor does; array formulas get the `{=...}` braces), plain
 * values as the trial renders them.
 */
export function formulaBarText(
  sheet: {
    getFormula(row: number, col: number): string | undefined;
    getValue(row: number, col: number): unknown;
  },
  row: number,
  col: number,
): string {
  const formula = sheet.getFormula(row, col);
  if (formula != null && formula !== '') {
    const array = extendView<SheetInternals, object>(sheet)._arrayFormula?.(
      row,
      col,
    );
    return array ? `{=${formula}}` : `=${formula}`;
  }
  const value = sheet.getValue(row, col);
  return value == null ? '' : generalText(value);
}

/** The core's shared formula colourer (same tokenizer as the cell editor and `FormulaTextBox`). */
export const colorSegments: (
  text: string,
) => { text: string; color?: string }[] = (text) =>
  sheetsNamespace(core)._formulaColorSegments?.(text) ?? [{ text }];

/** The trial's bar shows a value as its `General` text (culture separators, `TRUE`, dates). */
const generalText: (value: unknown) => string = (value) =>
  sheetsNamespace(core)._generalText?.(value) ?? String(value);

/** True when the bar colourises its content — the trial colours `=...` formulas but paints the
 *  array-formula `{=...}` braces plain (measured: one uncoloured span for the whole text). */
export const isFormulaText = (text: string): boolean =>
  text.startsWith('=') && !text.startsWith('{=');
