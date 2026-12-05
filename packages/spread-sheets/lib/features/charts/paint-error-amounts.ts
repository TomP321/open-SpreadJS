import type { PaintContext } from './paint.ts';
import type { PaintSeries } from './paint-model.ts';
import type { JsonRecord } from './types.ts';
import { resolveRefValues } from './data.ts';

function stdDev(values: number[]): number {
  const n = values.length;
  if (n < 1) return 0;
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const variance =
    values.reduce((s, v) => s + (v - mean) * (v - mean), 0) /
    Math.max(1, n - 1);
  return Math.sqrt(variance);
}

/** Compute the positive / negative error amount for each data point. */
export function errorAmounts(
  pc: PaintContext,
  ser: PaintSeries,
  eb: JsonRecord,
  blanksAs: number,
): { plus: (number | null)[]; minus: (number | null)[] } {
  const values = ser.values;
  const finite = values.filter(
    (v): v is number => v !== null && Number.isFinite(v),
  );
  const n = finite.length || 1;
  const valueType = Number(eb.errValType ?? 1);
  const barType = Number(eb.errBarType ?? 0);
  const val = Number(eb.val ?? 0);
  const showPlus = barType === 0 || barType === 2;
  const showMinus = barType === 0 || barType === 1;
  const plus: (number | null)[] = new Array(values.length).fill(null);
  const minus: (number | null)[] = new Array(values.length).fill(null);

  if (valueType === 0) {
    // custom
    const pos = eb.plus?.numRef?.f
      ? resolveRefValues(pc.sheet, eb.plus.numRef.f, blanksAs)
      : [];
    const neg = eb.minus?.numRef?.f
      ? resolveRefValues(pc.sheet, eb.minus.numRef.f, blanksAs)
      : [];
    for (let i = 0; i < values.length; i++) {
      if (values[i] === null) continue;
      const p = Number(pos[i]);
      const m = Number(neg[i]);
      if (showPlus && Number.isFinite(p)) plus[i] = Math.abs(p);
      if (showMinus && Number.isFinite(m)) minus[i] = Math.abs(m);
    }
    return { plus, minus };
  }

  let amount: (value: number) => number;
  switch (valueType) {
    case 2:
      amount = (value) => (Math.abs(value) * val) / 100;
      break;
    case 3: {
      const deviation = stdDev(finite);
      amount = () => (eb.val === undefined ? 1 : val) * deviation;
      break;
    }
    case 4: {
      const standardError = stdDev(finite) / Math.sqrt(n);
      amount = () => (eb.val === undefined ? 1 : val) * standardError;
      break;
    }
    default:
      amount = () => val;
  }

  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === null) continue;
    const a = amount(v);
    if (showPlus) plus[i] = a;
    if (showMinus) minus[i] = a;
  }
  return { plus, minus };
}
