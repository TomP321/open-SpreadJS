import { CalcError, error, ErrorCode, normalizeNumber } from '../values.ts';

export function percentRank(
  values: number[],
  target: number,
  exclusive: boolean,
  significance = 3,
): number | CalcError {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return error(ErrorCode.na);
  if (target < sorted[0]! || target > sorted[sorted.length - 1]!)
    return error(ErrorCode.na);
  let below = 0;
  for (const value of sorted) if (value < target) below++;
  const equal = sorted.filter((value) => value === target).length;
  let result: number;
  if (exclusive) {
    if (equal > 0) result = (below + 1) / (sorted.length + 1);
    else {
      const above = sorted.length - below;
      result =
        (below +
          (target - sorted[below - 1]!) /
            (sorted[above]! - sorted[below - 1]!)) /
        (sorted.length + 1);
    }
  } else {
    // TASK 124 (measured): INC rank of an exact match is below/(n-1) (PERCENTRANK(B1:C3,1,2) -> 0.33).
    if (sorted.length === 1) result = 0;
    else if (equal > 0) result = below / (sorted.length - 1);
    else {
      const lowRank = (below - 1) / (sorted.length - 1);
      const highRank = below / (sorted.length - 1);
      result =
        lowRank +
        (highRank - lowRank) *
          ((target - sorted[below - 1]!) /
            (sorted[below]! - sorted[below - 1]!));
    }
  }
  // TASK 124 (measured): the significance argument truncates the result
  // (PERCENTRANK(B1:C3,1,2) -> 0.33, not 0.333333).
  if (Number.isFinite(significance) && significance >= 1 && significance < 15) {
    const factor = 10 ** Math.trunc(significance);
    result = Math.trunc(result * factor) / factor;
  }
  return normalizeNumber(result);
}
