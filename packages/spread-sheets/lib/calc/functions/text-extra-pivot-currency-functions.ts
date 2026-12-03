import { type Args, type EvalContext } from '../evaluate.ts';
import { type Value, isReference, error, ErrorCode, CalcError, normalizeNumber } from '../values.ts';
import { define, type DefinedFunction } from './common.ts';

const EURO_RATES: Record<string, number> = {
  EUR: 1,
  DEM: 1.95583,
  FRF: 6.55957,
  ITL: 1936.27,
  ESP: 166.386,
  BEF: 40.3399,
  LUF: 40.3399,
  NLG: 2.20371,
  ATS: 13.7603,
  PTE: 200.482,
  IEP: 0.787564,
  FIM: 5.94573,
  GRD: 340.75,
  SIT: 239.64,
  CYP: 0.585274,
  MTL: 0.4293,
  SKK: 30.126,
  EEK: 15.6466,
  LVL: 0.702804,
  LTL: 3.4528,
  TRL: 1906032.5,
};

/** Duck-typed view of the pivot objects GETPIVOTDATA reads (see src/pivot). */
interface PivotDataLike {
  _getDataFieldValue(
    dataName: string, pairs: readonly (readonly [string, string | number])[], refRow?: number, refCol?: number,
  ): number | null | undefined;
}

interface PivotManagerLike {
  findPivotTable(row: number, col: number): PivotDataLike | null | undefined;
}

/** GETPIVOTDATA(data_name, pivot_table, [field1, item1], ...) — TASK 42 item 3. */
function getPivotData(args: Args, ctx: EvalContext): Value {
  // TASK 124 (measured): a reference data_field answers #REF! (GETPIVOTDATA(A1:A3,1,2) and
  // GETPIVOTDATA(D1,1,2) -> #REF!).
  if (isReference(args.value(0))) return error(ErrorCode.ref);
  const first = args.scalar(0);
  if (first instanceof CalcError) return first;
  const dataName = first === null ? '' : typeof first === 'string' ? first : String(first);
  const ref = args.value(1);
  if (ref instanceof CalcError) return ref;
  if (!isReference(ref)) return error(ErrorCode.ref);
  const area = ref.areas[0]!;
  if (ref.areas.length !== 1 || area.r1 !== area.r2 || area.c1 !== area.c2) return error(ErrorCode.value);
  const manager = (area.sheet as unknown as { pivotTables?: PivotManagerLike }).pivotTables;
  const pivot = manager?.findPivotTable(area.r1, area.c1);
  if (!pivot) return error(ErrorCode.ref);
  const rest = args.count - 2;
  if (rest % 2 !== 0) return error(ErrorCode.value);
  const pairs: (readonly [string, string | number])[] = [];
  for (let i = 0; i < rest; i += 2) {
    const field = args.scalar(2 + i);
    if (field instanceof CalcError) return field;
    if (field === null || field === '') return error(ErrorCode.ref);
    const item = args.scalar(3 + i);
    if (item instanceof CalcError) return item;
    const itemValue: string | number = typeof item === 'number' ? item : item === null ? '' : String(item);
    pairs.push([typeof field === 'string' ? field : String(field), itemValue]);
  }
  void ctx;
  const value = pivot._getDataFieldValue(dataName, pairs, area.r1, area.c1);
  if (value === undefined) return error(ErrorCode.ref);
  return value === null ? 0 : value;
}

export const TEXT_EXTRA_PIVOT_CURRENCY_FUNCTIONS: DefinedFunction[] = [
  define('GETPIVOTDATA', 2, 255, getPivotData),
  define('EUROCONVERT', 3, 5, (args) => {
    const value = args.number(0);
    const source = args.text(1).toUpperCase();
    const target = args.text(2).toUpperCase();
    const from = EURO_RATES[source];
    const to = EURO_RATES[target];
    if (from === undefined || to === undefined) return error(ErrorCode.value);
    const fullPrecision = args.isMissing(3) ? false : args.boolean(3);
    const result = (value / from) * to;
    void fullPrecision;
    const decimals = target === 'EUR' ? 2 : 0;
    const scale = Math.pow(10, decimals);
    return normalizeNumber(Math.round(result * scale) / scale);
  }),
];
