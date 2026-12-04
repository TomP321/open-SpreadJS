import { type EvaluatorState } from './evaluate-state.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Value, lookupVar, error, ErrorCode } from './values.ts';
import { translateRefs } from './parser.ts';

export function evaluateName(this: EvaluatorState, name: string, sheetName: string | undefined, ctx: EvalContext): Value {
    const bound = lookupVar(ctx.env, name);
    if (bound !== undefined) return bound;
    let sheet = ctx.sheet;
    if (sheetName) {
      const found = this.host.sheetFromName(sheetName);
      if (!found) return error(ErrorCode.ref);
      sheet = found;
    }
    const tableRef = this.host.resolveTableName?.(name, sheet);
    if (tableRef !== undefined) return tableRef;
    const info = this.host.resolveName(name, sheet, ctx.row, ctx.col);
    if (!info) {
      const upper = name.toUpperCase();
      if (upper === 'TRUE') return true;
      if (upper === 'FALSE') return false;
      return error(ErrorCode.name);
    }
    const deltaRow = ctx.row - info.baseRow;
    const deltaCol = ctx.col - info.baseCol;
    const ast = this.host.isR1C1() ? info.ast : translateRefs(info.ast, deltaRow, deltaCol);
    return this.evaluate(ast, ctx);
  }
