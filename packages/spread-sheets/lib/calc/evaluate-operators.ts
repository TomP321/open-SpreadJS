import { type EvaluatorState } from './evaluate-state.ts';
import { AstNode, BinaryNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Value, isReference, isArray, parseNumberText, normalizeNumber, CalcError, error, ErrorCode, dateToSerial, isMissing } from './values.ts';
import { implicitIntersect } from './evaluate-intersection.ts';
import { mapMatrix, toMatrix, elementwise } from './evaluate-matrix.ts';
import { arithmeticNumber, unaryPlus } from './evaluate-arithmetic.ts';
import { scalar } from './evaluate-coercion.ts';
import { applyBinaryScalar } from './evaluate-binary.ts';

export function evaluateUnary(this: EvaluatorState, op: '-' | '+' | '@', operand: AstNode, ctx: EvalContext): Value {
    if (op === '@') {
      const value = this.evaluate(operand, ctx);
      return implicitIntersect(ctx, value);
    }
    const value = this.evaluate(operand, ctx);
    if (ctx.arrayMode && (isReference(value) || isArray(value))) {
      return mapMatrix(toMatrix(ctx, value), (item) => (op === '-' ? -arithmeticNumber(item) : unaryPlus(item)));
    }
    if (op === '+') {
      const resolved = scalar(ctx, value);
      if (typeof resolved === 'string') {
        const parsed = parseNumberText(resolved);
        return parsed === undefined ? resolved : normalizeNumber(parsed);
      }
      return resolved;
    }
    const resolved = scalar(ctx, value);
    if (resolved instanceof CalcError) return resolved;
    if (resolved === null) return 0;
    if (typeof resolved === 'boolean') return resolved ? -1 : 0;
    if (typeof resolved === 'string') {
      const parsed = parseNumberText(resolved);
      if (parsed === undefined) return error(ErrorCode.value);
      return normalizeNumber(-parsed);
    }
    if (typeof resolved === 'number') return normalizeNumber(-resolved);
    if (resolved instanceof Date) return normalizeNumber(-dateToSerial(resolved));
    return error(ErrorCode.value);
  }

export function evaluateBinary(this: EvaluatorState, node: BinaryNode, ctx: EvalContext): Value {
    const leftValue = this.evaluate(node.left, ctx);
    const rightValue = this.evaluate(node.right, ctx);
    if (isMissing(leftValue) || isMissing(rightValue)) return error(ErrorCode.value);
    if (
      isArray(leftValue) ||
      isArray(rightValue) ||
      (ctx.arrayMode && (isReference(leftValue) || isReference(rightValue)))
    ) {
      const left = toMatrix(ctx, leftValue);
      const right = toMatrix(ctx, rightValue);
      return elementwise(left, right, (a, b) => applyBinaryScalar(node.op, a, b));
    }
    const left = scalar(ctx, leftValue);
    const right = scalar(ctx, rightValue);
    return applyBinaryScalar(node.op, left, right);
  }
