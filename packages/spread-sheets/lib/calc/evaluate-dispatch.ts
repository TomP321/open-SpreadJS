import { type EvaluatorState } from './evaluate-state.ts';
import { AstNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import {
  Value,
  error,
  MISSING,
  AreaRef,
  isReference,
  ErrorCode,
  ReferenceValue,
  isArray,
  normalizeNumber,
  ScalarValue,
  CalcArray,
  isLambda,
} from './values.ts';
import { intersectReferences } from './evaluate-intersection.ts';
import { mapMatrix, toMatrix } from './evaluate-matrix.ts';
import { arithmeticNumber } from './evaluate-arithmetic.ts';
import { toNumber, scalar } from './evaluate-coercion.ts';

export function evaluate(
  this: EvaluatorState,
  node: AstNode,
  ctx: EvalContext,
): Value {
  switch (node.kind) {
    case 'number':
      return node.value;
    case 'string':
      return node.value;
    case 'boolean':
      return node.value;
    case 'error':
      return error(node.value);
    case 'missing':
      return MISSING;
    case 'ref':
      return this.resolveRef(node, ctx);
    case 'range':
      return this.resolveRange(node.start, node.end, ctx);
    case 'union': {
      const areas: AreaRef[] = [];
      for (const part of node.parts) {
        const value = this.evaluate(part, ctx);
        if (!isReference(value)) return error(ErrorCode.value);
        areas.push(...value.areas);
      }
      return new ReferenceValue(areas);
    }
    case 'intersect': {
      const left = this.evaluate(node.left, ctx);
      const right = this.evaluate(node.right, ctx);
      if (!isReference(left) || !isReference(right))
        return error(ErrorCode.null);
      const areas = intersectReferences(left, right);
      return areas.length ? new ReferenceValue(areas) : error(ErrorCode.null);
    }
    case 'paren':
      return this.evaluate(node.inner, ctx);
    case 'unary':
      return this.evaluateUnary(node.op, node.operand, ctx);
    case 'percent': {
      const value = this.evaluate(node.operand, ctx);
      if (ctx.arrayMode && (isReference(value) || isArray(value))) {
        return mapMatrix(
          toMatrix(ctx, value),
          (item) => arithmeticNumber(item) / 100,
        );
      }
      const number = toNumber(ctx, value);
      return normalizeNumber(number / 100);
    }
    case 'binary':
      return this.evaluateBinary(node, ctx);
    case 'array': {
      const rows: ScalarValue[][] = node.rows.map((row) =>
        row.map((item) => {
          const value = this.evaluate(item, ctx);
          return scalar(ctx, value);
        }),
      );
      return new CalcArray(rows);
    }
    case 'spill': {
      const ref = this.evaluate(node.ref, ctx);
      if (!isReference(ref) || ref.areas.length !== 1)
        return error(ErrorCode.ref);
      const area = ref.areas[0]!;
      if (area.r1 !== area.r2 || area.c1 !== area.c2)
        return error(ErrorCode.ref);
      const spill = this.host.getSpillRange(area.sheet, area.r1, area.c1);
      if (!spill) return error(ErrorCode.ref);
      return new ReferenceValue([spill]);
    }
    case 'name':
      return this.evaluateName(node.name, node.sheet, ctx);
    case 'function':
      return this.callFunction(node, ctx);
    case 'call': {
      const callee = this.evaluate(node.callee, ctx);
      if (!isLambda(callee)) return error(ErrorCode.value);
      return this.invokeLambda(callee, node.args, ctx);
    }
    case 'structured':
      return this.host.resolveStructured
        ? this.host.resolveStructured(
            node.table,
            node.spec,
            ctx.sheet,
            ctx.row,
            ctx.col,
          )
        : error(ErrorCode.name);
  }
}
