import type { DesignerApi as Designer } from '../designer-api.ts';

/* ------------------------------------------------------------------ apply --- */

// Dynamic enum/rule fields are read from opaque core objects without converting them.
export const cast = (value: unknown): Record<string, unknown> =>
  value as Record<string, unknown>;

/** The `ConditionalFormatting` enum table of the running core. */
export function cfEnums(designer: Designer): Record<string, unknown> {
  return cast(designer.gc.Spread.Sheets.ConditionalFormatting);
}

/** The `Style` the rule carries (empty object = the core's default CF style). */
export function ruleStyle(
  designer: Designer,
  style: Record<string, unknown> | undefined,
): unknown {
  const instance = new designer.gc.Spread.Sheets.Style();
  // Style fields are dynamically keyed by the format dialog's record.
  const dynamicStyle = cast(instance);
  for (const [key, value] of Object.entries(style ?? {}))
    dynamicStyle[key] = value;
  return instance;
}

/* ---------------------------------------------------------------- manager --- */

/** The core `RuleType` numbers (public `ConditionalFormatting.RuleType`). */
export function cfRuleTypes(designer: Designer): Record<string, number> {
  // The runtime rule-type enum is indexed by the manager's string names.
  return cast(cfEnums(designer).RuleType ?? {}) as Record<string, number>;
}

/** Access one rule's members through its public methods (the rule classes are opaque here). */
// Opaque rules expose dynamic methods; keep the original receiver (and nullish fallback).
export const obj = (value: unknown): Record<string, unknown> =>
  (value ?? {}) as Record<string, unknown>;
export const call = (
  target: Record<string, unknown>,
  name: string,
): unknown => {
  const fn = target[name];
  // A callable rule member is a zero-argument getter with an opaque result.
  return typeof fn === 'function'
    ? (fn as () => unknown).call(target)
    : undefined;
};
export const numCall = (
  target: Record<string, unknown>,
  name: string,
  fallback: number,
): number => {
  const value = call(target, name);
  return Number(value ?? fallback);
};
