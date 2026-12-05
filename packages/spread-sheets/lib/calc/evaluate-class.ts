import {
  type EvalHost,
  type EvalContext,
  type CustomFunctionLike,
} from './evaluate-types.ts';
import { AstNode, RefNode, BinaryNode, FunctionNode } from './parser.ts';
import {
  Value,
  ScalarValue,
  ReferenceValue,
  LambdaValue,
  CalcArray,
} from './values.ts';
import { type Worksheet } from '../worksheet.ts';
import { Args } from './evaluate-args.ts';
import { evaluate } from './evaluate-dispatch.ts';
import { evaluateName } from './evaluate-name.ts';
import { resolveExternalRef } from './evaluate-external.ts';
import { resolveRef } from './evaluate-reference.ts';
import { cacheRef } from './evaluate-cache-ref.ts';
import { resolveRange } from './evaluate-range.ts';
import { evaluateUnary, evaluateBinary } from './evaluate-operators.ts';
import { callFunction } from './evaluate-call.ts';
import {
  callCustomFunction,
  runCustom,
  customArgument,
} from './evaluate-custom.ts';
import { fromCustomResult, contextObject } from './evaluate-custom-result.ts';
import { invokeLambdaValues, invokeLambda } from './evaluate-lambda.ts';
import {
  scalar as evaluateScalar,
  number as evaluateNumber,
  arrayArg,
} from './evaluate-scalar-methods.ts';

export class Evaluator {
  constructor(private readonly host: EvalHost) {}
  declare evaluate: (node: AstNode, ctx: EvalContext) => Value;
  declare scalar: (node: AstNode, ctx: EvalContext) => ScalarValue;
  declare number: (node: AstNode, ctx: EvalContext) => number;
  declare evaluateName: (
    name: string,
    sheetName: string | undefined,
    ctx: EvalContext,
  ) => Value;
  declare private resolveExternalRef: (node: RefNode) => Value;
  declare resolveRef: (node: RefNode, ctx: EvalContext) => Value;
  declare private cacheRef: (
    node: RefNode,
    sheet: Worksheet,
    value: ReferenceValue,
  ) => ReferenceValue;
  declare resolveRange: (
    startNode: AstNode,
    endNode: AstNode,
    ctx: EvalContext,
  ) => Value;
  declare private evaluateUnary: (
    op: '-' | '+' | '@',
    operand: AstNode,
    ctx: EvalContext,
  ) => Value;
  declare private evaluateBinary: (node: BinaryNode, ctx: EvalContext) => Value;
  declare callFunction: (node: FunctionNode, ctx: EvalContext) => Value;
  declare callCustomFunction: (
    fn: CustomFunctionLike,
    node: FunctionNode,
    ctx: EvalContext,
  ) => Value;
  declare private runCustom: (
    fn: CustomFunctionLike,
    evaluate: (...items: unknown[]) => unknown,
    ctx: EvalContext,
    values: unknown[],
  ) => unknown;
  declare private customArgument: (
    fn: CustomFunctionLike,
    args: Args,
    index: number,
    ctx: EvalContext,
  ) => unknown;
  declare fromCustomResult: (result: unknown) => Value;
  declare contextObject: (ctx: EvalContext) => Record<string, unknown>;
  declare invokeLambdaValues: (
    lambda: LambdaValue,
    values: Value[],
    ctx: EvalContext,
  ) => Value;
  declare invokeLambda: (
    lambda: LambdaValue,
    argNodes: AstNode[],
    ctx: EvalContext,
  ) => Value;
  declare arrayArg: (node: AstNode, ctx: EvalContext) => CalcArray;
}

// Install extracted methods once, preserving method order and descriptors
// without introducing per-instance allocations or hot-path delegation.
Object.defineProperties(Evaluator.prototype, {
  evaluate: { value: evaluate, writable: true, configurable: true },
  scalar: { value: evaluateScalar, writable: true, configurable: true },
  number: { value: evaluateNumber, writable: true, configurable: true },
  evaluateName: { value: evaluateName, writable: true, configurable: true },
  resolveExternalRef: {
    value: resolveExternalRef,
    writable: true,
    configurable: true,
  },
  resolveRef: { value: resolveRef, writable: true, configurable: true },
  cacheRef: { value: cacheRef, writable: true, configurable: true },
  resolveRange: { value: resolveRange, writable: true, configurable: true },
  evaluateUnary: { value: evaluateUnary, writable: true, configurable: true },
  evaluateBinary: { value: evaluateBinary, writable: true, configurable: true },
  callFunction: { value: callFunction, writable: true, configurable: true },
  callCustomFunction: {
    value: callCustomFunction,
    writable: true,
    configurable: true,
  },
  runCustom: { value: runCustom, writable: true, configurable: true },
  customArgument: { value: customArgument, writable: true, configurable: true },
  fromCustomResult: {
    value: fromCustomResult,
    writable: true,
    configurable: true,
  },
  contextObject: { value: contextObject, writable: true, configurable: true },
  invokeLambdaValues: {
    value: invokeLambdaValues,
    writable: true,
    configurable: true,
  },
  invokeLambda: { value: invokeLambda, writable: true, configurable: true },
  arrayArg: { value: arrayArg, writable: true, configurable: true },
});
