import { BarcodeExValue, ImageExValue, SparklineExValue } from './values.ts';
import type { Worksheet } from '../model.ts';
import { AstNode } from './parser.ts';
import { AreaRef, CalcArray, CalcError, ScalarValue } from './values.ts';
import { resolveName } from './engine-deps.ts';
import { getSpillRange } from './engine-eval.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineHostValuesMethods {
  getCellValue(sheet: Worksheet, row: number, col: number): ScalarValue;
  getSpillRange(
    sheet: Worksheet,
    row: number,
    col: number,
  ): AreaRef | undefined;
  resolveName(
    name: string,
    sheet: Worksheet,
  ): { ast: AstNode; baseRow: number; baseCol: number } | undefined;
}

export const engineHostValuesMethods: EngineHostValuesMethods &
  ThisType<CalcEngine> = {
  getCellValue(sheet: Worksheet, row: number, col: number): ScalarValue {
    const value = sheet._fastValue(row, col);
    if (value === null || value === undefined) return null;
    if (
      typeof value === 'number' ||
      typeof value === 'string' ||
      typeof value === 'boolean'
    )
      return value;
    if (
      value instanceof Date ||
      value instanceof SparklineExValue ||
      value instanceof BarcodeExValue ||
      value instanceof ImageExValue
    )
      return value;
    if (value instanceof CalcError) return value;
    if (value instanceof CalcArray) return value.at(0, 0);
    if (value && typeof value === 'object' && 'error' in value)
      return new CalcError(String(value.error));
    return String(value);
  },

  getSpillRange(
    sheet: Worksheet,
    row: number,
    col: number,
  ): AreaRef | undefined {
    return getSpillRange(this, sheet, row, col);
  },

  resolveName(
    name: string,
    sheet: Worksheet,
  ): { ast: AstNode; baseRow: number; baseCol: number } | undefined {
    return resolveName(this, name, sheet);
  },
};
