import {
  Value,
  Missing,
  MISSING,
  ErrorThrown,
  isMissing,
  ScalarValue,
  CalcArray,
} from './values.ts';
import { AstNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Evaluator } from './evaluate-class.ts';
import { scalar, toNumber, toText, toBoolean } from './evaluate-coercion.ts';
import { toMatrix } from './evaluate-matrix.ts';

/** Lazy argument list handed to built-in functions. */
export class Args {
  private readonly cache: (Value | Missing | undefined)[];
  constructor(
    readonly nodes: AstNode[],
    private ctx: EvalContext,
    private evaluator: Evaluator,
  ) {
    this.cache = new Array<Value | Missing | undefined>(nodes.length).fill(
      undefined,
    );
  }
  /** Reuses a cached argument list for the same function node. */
  reset(ctx: EvalContext, evaluator: Evaluator): this {
    this.ctx = ctx;
    this.evaluator = evaluator;
    this.cache.fill(undefined);
    return this;
  }
  get count(): number {
    return this.nodes.length;
  }
  node(index: number): AstNode {
    return this.nodes[index] ?? { kind: 'missing' };
  }
  value(index: number): Value | Missing {
    if (this.cache[index] === undefined) {
      const node = this.nodes[index];
      if (!node || node.kind === 'missing') this.cache[index] = MISSING;
      else {
        try {
          this.cache[index] = this.evaluator.evaluate(node, this.ctx);
        } catch (thrown) {
          if (thrown instanceof ErrorThrown) this.cache[index] = thrown.value;
          else throw thrown;
        }
      }
    }
    return this.cache[index]!;
  }
  /** Like value() but converts thrown errors to error values. */
  safe(index: number): Value {
    const value = this.value(index);
    return isMissing(value) ? null : value;
  }
  scalar(index: number): ScalarValue {
    return scalar(this.ctx, this.value(index));
  }
  number(index: number): number {
    return toNumber(this.ctx, this.value(index));
  }
  integer(index: number): number {
    return Math.trunc(this.number(index));
  }
  text(index: number): string {
    return toText(this.ctx, this.value(index));
  }
  boolean(index: number): boolean {
    return toBoolean(this.ctx, this.value(index));
  }
  isMissing(index: number): boolean {
    return this.node(index).kind === 'missing';
  }
  matrix(index: number): CalcArray {
    const value = this.value(index);
    return new CalcArray(toMatrix(this.ctx, value));
  }
  /** Evaluates an argument in array mode. */
  array(index: number): CalcArray {
    const node = this.node(index);
    return this.evaluator.arrayArg(node, this.ctx);
  }
  environment(): EvalContext {
    return this.ctx;
  }
  evaluatorRef(): Evaluator {
    return this.evaluator;
  }
}
