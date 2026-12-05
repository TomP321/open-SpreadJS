import type { Worksheet } from '../worksheet.ts';
import type { AreaData } from '../sheet-common.ts';
import { Range } from '../primitives.ts';
import { CopyToOptions } from './enums.ts';

export function rememberTransferValues(
  sheet: Worksheet,
  data: AreaData,
  from: Range,
  target: Range,
  tr: number,
  tc: number,
  option: number,
  move: boolean,
): Map<
  string,
  { r: number; c: number; value: unknown; formula: string | null }
> {
  const oldValues = new Map<
    string,
    { r: number; c: number; value: unknown; formula: string | null }
  >();
  const remember = (r: number, c: number) => {
    const key = `${r}:${c}`;
    if (!oldValues.has(key))
      oldValues.set(key, {
        r,
        c,
        value: sheet.getValue(r, c),
        formula: sheet.getFormula(r, c),
      });
  };
  if (option & (CopyToOptions.value | CopyToOptions.formula))
    for (const [r, c] of data.cells.entries()) {
      if (target.contains(r, c) || (move && from.contains(r, c)))
        remember(r, c);
      if (from.contains(r, c)) remember(r - from.row + tr, c - from.col + tc);
    }
  return oldValues;
}
