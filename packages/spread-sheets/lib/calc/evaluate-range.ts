import { type EvaluatorState } from './evaluate-state.ts';
import { AstNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Value, isReference, error, ErrorCode, AreaRef, ReferenceValue } from './values.ts';

export function resolveRange(this: EvaluatorState, startNode: AstNode, endNode: AstNode, ctx: EvalContext): Value {
    const start = this.evaluate(startNode, ctx);
    const end = this.evaluate(endNode, ctx);
    if (!isReference(start) || !isReference(end)) return error(ErrorCode.value);
    const areas: AreaRef[] = [];
    for (const left of start.areas) {
      for (const right of end.areas) {
        if (left.sheet !== right.sheet) return error(ErrorCode.ref);
        areas.push({
          sheet: left.sheet,
          r1: Math.min(left.r1, right.r1),
          c1: Math.min(left.c1, right.c1),
          r2: Math.max(left.r2, right.r2),
          c2: Math.max(left.c2, right.c2),
          wholeRow: left.wholeRow || right.wholeRow,
          wholeCol: left.wholeCol || right.wholeCol,
        });
      }
    }
    return new ReferenceValue(areas);
  }
