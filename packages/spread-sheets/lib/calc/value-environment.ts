import type { Value } from './value-types.ts';

/** A LAMBDA closure. */
export interface LambdaValue {
  kind: 'lambda';
  params: string[];
  body: unknown;
  context: EvalEnvironment;
}

export function isLambda(value: unknown): value is LambdaValue {
  // Read the discriminator directly, preserving the original structural check
  // (including objects with inherited or accessor-based kind properties).
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as LambdaValue).kind === 'lambda'
  );
}

/** Evaluation environment for names and LET/LAMBDA bindings. */
export interface EvalEnvironment {
  vars: Map<string, Value>;
  parent?: EvalEnvironment;
}

export function lookupVar(
  env: EvalEnvironment | undefined,
  name: string,
): Value | undefined {
  const key = name.toUpperCase();
  for (let current = env; current; current = current.parent) {
    if (current.vars.has(key)) return current.vars.get(key);
  }
  return undefined;
}
