import type { IPivotConditionFilterInfo } from './types.ts';
/** Value/top10 filter over aggregated results, applied to item lists. */
export function valueFilterItems(
  filter: (IPivotConditionFilterInfo & { kind: 'condition' }) | undefined,
  items: string[],
  valueOf: (itemText: string) => number | null,
): string[] {
  if (!filter) return items;
  // The filter contract permits open condition objects; the evaluator reads the existing payload shape.
  const condition = filter.condition as {
    conType: number;
    val: unknown;
    operator: number;
    type?: number;
  };
  if (condition.conType === 3 /* top10 */) {
    const scored = items.map((item) => ({
      item,
      value: valueOf(item) ?? Number.NEGATIVE_INFINITY,
    }));
    scored.sort((a, b) => b.value - a.value);
    let count: number;
    if ((condition.type ?? 0) === 0) count = Math.round(Number(condition.val));
    else {
      const values = items.map(valueOf).filter((v): v is number => v != null);
      const total = values.reduce((s, v) => s + v, 0);
      const bySum = (condition.type ?? 0) === 2;
      if (bySum) {
        let acc = 0;
        for (
          count = 0;
          count < scored.length && acc < (total * Number(condition.val)) / 100;
          count++
        )
          acc += scored[count]!.value;
      } else {
        count = Math.ceil((items.length * Number(condition.val)) / 100);
      }
    }
    const top = scored.slice(0, Math.max(0, count)).map((entry) => entry.item);
    if (condition.operator === -1 /* bottom */) {
      const bottomSet = new Set(
        scored
          .slice(scored.length - Math.max(0, count))
          .map((entry) => entry.item),
      );
      return items.filter((item) => bottomSet.has(item));
    }
    const topSet = new Set(top);
    return items.filter((item) => topSet.has(item));
  }
  const operator = condition.operator;
  // Non-top10 operators read indexed bounds and coerce them below, without validating the payload.
  const bounds = condition.val as unknown[];
  return items.filter((item) => {
    const value = valueOf(item);
    if (value == null) return false;
    switch (operator) {
      case 0:
        return value === Number(bounds[0]);
      case 1:
        return value !== Number(bounds[0]);
      case 2:
        return value > Number(bounds[0]);
      case 3:
        return value >= Number(bounds[0]);
      case 4:
        return value < Number(bounds[0]);
      case 5:
        return value <= Number(bounds[0]);
      case 6:
        return value >= Number(bounds[0]) && value <= Number(bounds[1]);
      case 7:
        return value < Number(bounds[0]) || value > Number(bounds[1]);
      default:
        return true;
    }
  });
}
