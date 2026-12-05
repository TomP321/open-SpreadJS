import { SubtotalType } from './types.ts';
/** Running accumulator for one aggregation cell. */
export class Aggregator {
  n = 0;
  nums = 0;
  sum = 0;
  product = 1;
  min = Infinity;
  max = -Infinity;
  private squares = 0;

  add(value: unknown): void {
    if (value == null || value === '') return;
    this.n++;
    if (typeof value === 'number' && Number.isFinite(value)) {
      this.nums++;
      this.sum += value;
      this.squares += value * value;
      this.product *= value;
      if (value < this.min) this.min = value;
      if (value > this.max) this.max = value;
    }
  }

  result(type: SubtotalType): number | null {
    switch (type) {
      case SubtotalType.count:
        return this.n;
      case SubtotalType.countNums:
        return this.nums;
      case SubtotalType.sum:
        return this.nums ? this.sum : null;
      case SubtotalType.average:
        return this.nums ? this.sum / this.nums : null;
      case SubtotalType.max:
        return this.nums ? this.max : null;
      case SubtotalType.min:
        return this.nums ? this.min : null;
      case SubtotalType.product:
        return this.nums ? this.product : null;
      case SubtotalType.stdDev:
        if (this.nums > 1)
          return Math.sqrt(
            (this.squares - (this.sum * this.sum) / this.nums) /
              (this.nums - 1),
          );
        return this.nums === 1 ? 0 : null;
      case SubtotalType.stdDevp:
        return this.nums
          ? Math.sqrt(
              (this.squares - (this.sum * this.sum) / this.nums) / this.nums,
            )
          : null;
      case SubtotalType.varr:
        if (this.nums > 1)
          return (
            (this.squares - (this.sum * this.sum) / this.nums) / (this.nums - 1)
          );
        return this.nums === 1 ? 0 : null;
      case SubtotalType.varp:
        return this.nums
          ? (this.squares - (this.sum * this.sum) / this.nums) / this.nums
          : null;
      default:
        return null;
    }
  }
}
