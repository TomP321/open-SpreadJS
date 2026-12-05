import type { EvaluatorState } from './evaluate-state.ts';
import type { RefNode } from './parser.ts';
import type { ReferenceValue } from './values.ts';
import type { Worksheet } from '../worksheet.ts';

export function cacheRef(
  this: EvaluatorState,
  node: RefNode,
  sheet: Worksheet,
  value: ReferenceValue,
): ReferenceValue {
  node._cache = {
    sheet,
    rows: sheet.getRowCount(),
    cols: sheet.getColumnCount(),
    value,
  };
  return value;
}
