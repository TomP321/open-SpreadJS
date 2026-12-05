import type { Range } from '../primitives.ts';
import type { ScaleRule } from './cf-scale-rule.ts';
import { Condition, ScaleType } from './cf-base.ts';

export function numericValues(
  sheet: { getValue(r: number, c: number): unknown },
  ranges: Range[],
): number[] {
  const values: number[] = [];
  for (const range of ranges)
    for (let r = Math.max(0, range.row); r < range.row + range.rowCount; r++)
      for (
        let c = Math.max(0, range.col);
        c < range.col + range.colCount;
        c++
      ) {
        const value = sheet.getValue(r, c);
        if (typeof value === 'number' && Number.isFinite(value))
          values.push(value);
      }
  values.sort((a, b) => a - b);
  return values;
}

export function percentile(values: number[], pct: number): number {
  if (!values.length) return 0;
  if (pct <= 0) return values[0]!;
  if (pct >= 100) return values[values.length - 1]!;
  const position = ((values.length - 1) * pct) / 100;
  const low = Math.floor(position),
    high = Math.ceil(position);
  return values[low]! + (values[high]! - values[low]!) * (position - low);
}

export function scaleValue(
  sheet: { getValue(r: number, c: number): unknown },
  rule: ScaleRule,
  values: number[],
  type: number,
  rawValue: unknown,
  isMin: boolean,
): number {
  const range = rule.ranges()[0];
  const value =
    typeof rawValue === 'string' && rawValue.startsWith('=')
      ? Number(
          new Condition(1, { expected: rawValue }).getExpected(
            sheet,
            range?.row ?? 0,
            range?.col ?? 0,
          ),
        )
      : Number(rawValue);
  switch (type) {
    case ScaleType.lowestValue:
      return values.length ? values[0]! : 0;
    case ScaleType.automin:
      return values.length ? Math.min(0, values[0]!) : 0;
    case ScaleType.highestValue:
      return values.length ? values[values.length - 1]! : 1;
    case ScaleType.automax:
      return values.length ? Math.max(0, values[values.length - 1]!) : 1;
    case ScaleType.percent:
      return values.length
        ? values[0]! + (value / 100) * (values[values.length - 1]! - values[0]!)
        : 0;
    case ScaleType.percentile:
      return percentile(values, value);
    case ScaleType.number:
      return value;
    case ScaleType.formula: {
      const range = rule.ranges()[0];
      const condition = new Condition(1, { expected: value });
      void sheet;
      return (
        Number(
          condition.getExpected(sheet, range?.row ?? 0, range?.col ?? 0),
        ) || 0
      );
    }
    default:
      return isMin ? 0 : 1;
  }
}
