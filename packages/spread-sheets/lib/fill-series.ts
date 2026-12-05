import { mod, calendarCycle } from './fill-calendar.ts';

export interface Series {
  /** Value at the start-anchored index k (negative for fills above/left of the block). */
  at(k: number): unknown;
}

/** Detects the trial's fill series for one line of start cells. */
export function detectSeries(
  values: unknown[],
  fillType: number,
): Series | null {
  const valueCount = values.length;
  if (!valueCount) return null;
  if (fillType === 0 || fillType === 3) {
    // direction/date types: the trial copies the line's first value everywhere.
    const first = values[0];
    return { at: () => first };
  }
  const allNumber = values.every((v) => typeof v === 'number');
  if (allNumber) {
    const first = Number(values[0]);
    if (fillType === 2) {
      const ratio =
        valueCount > 1 && first !== 0 ? Number(values[1]) / first : 2;
      return { at: (k) => first * Math.pow(ratio, k) };
    }
    const step = valueCount > 1 ? Number(values[1]) - first : 1;
    return { at: (k) => first + step * k };
  }
  if (fillType === 1 || fillType === 2) return null; // forced numeric series on non-numeric lines: nothing
  const allDate = values.every((v) => v instanceof Date);
  const allString = values.every((v) => typeof v === 'string');
  if (allDate) {
    const first = values[0].getTime();
    const dayMs = 86400000;
    const delta = valueCount > 1 ? (values[1].getTime() - first) / dayMs : 1;
    return { at: (k) => new Date(first + delta * dayMs * k) };
  }
  if (allString) {
    const strings = values;
    const list = calendarCycle(strings);
    if (list) {
      const pos = list.indexOf(strings[0]!);
      return { at: (k) => list[mod(pos + k, list.length)] };
    }
    const parts = strings.map((v) => /^(.*?)(\d+)(\D*)$/.exec(v));
    if (
      parts.every((m) => !!m) &&
      parts.every((m) => m![1] === parts[0]![1] && m![3] === parts[0]![3])
    ) {
      const base = parts[0]!;
      const step = valueCount > 1 ? Number(parts[1]![2]) - Number(base[2]) : 1;
      const width = base[2].length;
      return {
        at: (k) => {
          const next = Number(base[2]) + step * k;
          const text =
            next >= 0 && width > 1 && String(next).length < width
              ? String(next).padStart(width, '0')
              : String(next);
          return `${base[1]}${text}${base[3]}`;
        },
      };
    }
    // Plain text: repeat the start pattern.
    return { at: (k) => strings[mod(k, valueCount)] };
  }
  return null; // mixed types: the trial fills nothing
}

/**
 * TASK 139 (`fill` command, AutoFillType.fillSeries): the linear/date/cycle series detection
 * for one start line — the same detector the `autoFill` API's FillType.linear path uses.
 */
export function detectFillSeries(values: unknown[]): Series | null {
  return detectSeries(values, 1);
}
