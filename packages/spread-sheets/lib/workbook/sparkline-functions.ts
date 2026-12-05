import { BarcodeExValue, SparklineExValue } from '../calc/values.ts';
import {
  addSparklineExTo,
  removeSparklineExFrom,
  type SparklineExObject,
  type SparklineFunctionEntry,
} from '../features/sparkline-ex.ts';
import { asRecord } from '../object-access.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function registerWorkbookSparkline(
  this: Workbook,
  sparklineEx: SparklineExObject,
): void {
  const state = workbookState(this);
  addSparklineExTo(this, sparklineEx);
  const fn = sparklineEx.createFunction?.();
  if (!fn) return;
  const name = String(fn.name ?? sparklineEx.name() ?? '');
  if (!name) return;
  const registered: SparklineFunctionEntry = {
    name,
    minArgs: fn.minArgs,
    maxArgs: fn.maxArgs,
    sparkline: sparklineEx,
    evaluate: (...args: unknown[]) => {
      const value = fn.evaluate(...args);
      if (value instanceof SparklineExValue || value instanceof BarcodeExValue)
        return value;
      // Extension functions may return opaque object payloads; keep them intact.
      return new SparklineExValue(
        name,
        (value && typeof value === 'object' ? value : { value }) as Record<
          string,
          unknown
        >,
      );
    },
  };
  // Literal keys name the optional capability hooks transferred from the source function.
  for (const flag of [
    'acceptsArray',
    'acceptsReference',
    'acceptsError',
    'acceptsMissingArgument',
    'isBranch',
    'isContextSensitive',
    'isVolatile',
    'findTestArgument',
    'findBranchArgument',
  ] as const) {
    const source = asRecord(fn)[flag];
    if (typeof source === 'function')
      asRecord(registered)[flag] = source.bind(fn);
  }
  state.calc?.addSparklineFunction?.(registered);
}

export function unregisterWorkbookSparkline(
  this: Workbook,
  name: string,
): void {
  const state = workbookState(this);
  for (const sparkline of removeSparklineExFrom(this, name)) {
    const key = String(sparkline.name?.() ?? name);
    state.calc?.removeSparklineFunction?.(key);
  }
}
