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

/** Internal view of the evaluator shared by extracted prototype methods. */
export interface EvaluatorState {
  readonly host: EvalHost;
  evaluate(node: AstNode, ctx: EvalContext): Value;
  scalar(node: AstNode, ctx: EvalContext): ScalarValue;
  number(node: AstNode, ctx: EvalContext): number;
  evaluateName(
    name: string,
    sheetName: string | undefined,
    ctx: EvalContext,
  ): Value;
  resolveExternalRef(node: RefNode): Value;
  resolveRef(node: RefNode, ctx: EvalContext): Value;
  cacheRef(
    node: RefNode,
    sheet: Worksheet,
    value: ReferenceValue,
  ): ReferenceValue;
  resolveRange(startNode: AstNode, endNode: AstNode, ctx: EvalContext): Value;
  evaluateUnary(op: '-' | '+' | '@', operand: AstNode, ctx: EvalContext): Value;
  evaluateBinary(node: BinaryNode, ctx: EvalContext): Value;
  callFunction(node: FunctionNode, ctx: EvalContext): Value;
  callCustomFunction(
    fn: CustomFunctionLike,
    node: FunctionNode,
    ctx: EvalContext,
  ): Value;
  runCustom(
    fn: CustomFunctionLike,
    evaluate: (...items: unknown[]) => unknown,
    ctx: EvalContext,
    values: unknown[],
  ): unknown;
  customArgument(
    fn: CustomFunctionLike,
    args: Args,
    index: number,
    ctx: EvalContext,
  ): unknown;
  fromCustomResult(result: unknown): Value;
  contextObject(ctx: EvalContext): Record<string, unknown>;
  invokeLambdaValues(
    lambda: LambdaValue,
    values: Value[],
    ctx: EvalContext,
  ): Value;
  invokeLambda(
    lambda: LambdaValue,
    argNodes: AstNode[],
    ctx: EvalContext,
  ): Value;
  arrayArg(node: AstNode, ctx: EvalContext): CalcArray;
}
