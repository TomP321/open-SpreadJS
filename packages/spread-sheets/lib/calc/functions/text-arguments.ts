import {
  numberToText,
  dateToSerial,
  isError,
  ReferenceValue,
  CalcArray,
} from '../values.ts';
import { raiseError, Args, EvalContext } from '../evaluate.ts';
import { entries } from './common.ts';

// Missing and non-scalar values keep the established empty-text fallback.
export function scalarText(value: unknown): string {
  if (value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return numberToText(value);
  if (value instanceof Date) return numberToText(dateToSerial(value));
  if (isError(value)) raiseError(value);
  return '';
}

export function textArg(args: Args, index: number): string {
  const value = args.scalar(index);
  if (isError(value)) raiseError(value);
  return scalarText(value);
}

export function integerArg(
  args: Args,
  index: number,
  fallback: number,
): number {
  if (args.isMissing(index)) return fallback;
  return Math.trunc(args.number(index));
}

export function flattenText(
  args: Args,
  ctx: EvalContext,
  start: number,
): string[] {
  const result: string[] = [];
  for (let index = start; index < args.count; index++) {
    const value = args.value(index);
    if (value instanceof ReferenceValue || value instanceof CalcArray) {
      for (const entry of entries(args, ctx, index)) {
        if (isError(entry.value)) raiseError(entry.value);
        result.push(scalarText(entry.value));
      }
    } else {
      if (isError(value)) raiseError(value);
      result.push(scalarText(value));
    }
  }
  return result;
}
