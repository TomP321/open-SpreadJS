import { asRecord } from '../object-access.ts';

/**
 * The subset of the calc evaluator's `Args` the barcode argument layer reads.
 * The real `Args` class satisfies it structurally; cell-type value lists build it directly.
 */
export interface BarcodeArgsSource {
  readonly count: number;
  safe(index: number): unknown;
}

/** Read one positional argument as the trial stores it (no coercion of the value type). */
export function argValue(args: BarcodeArgsSource, index: number): unknown {
  if (args.count <= index) return undefined;
  const raw = args.safe(index);
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw === 'object') {
    const record = asRecord(raw);
    if (typeof record.error === 'string') return undefined;
    const inner = record.value;
    return typeof inner === 'object' && inner !== null ? String(inner) : inner;
  }
  return raw;
}

export const asNumber = (value: unknown): number | undefined => {
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : undefined;
  if (
    typeof value === 'string' &&
    value.trim() !== '' &&
    !Number.isNaN(Number(value))
  )
    return Number(value);
  return undefined;
};

export const asText = (value: unknown): string =>
  value === undefined || value === null ? '' : String(value);
