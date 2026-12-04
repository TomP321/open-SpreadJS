import { ConditionRuleBase } from './cf-base.ts';
import { Range, Style } from '../primitives.ts';
import { type JsonRecord, serializeValue } from '../serialization.ts';

export class SparklineRule extends ConditionRuleBase {
  constructor(type?: number, options?: unknown, ranges?: Range[]) {
    super(16, undefined, ranges);
    this.sparklineTypeValue = type;
    this.sparklineOptionsValue = options;
  }
  sparklineTypeValue?: number;
  sparklineOptionsValue?: unknown;
  sparklineType(): number | undefined { return this.sparklineTypeValue; }
  sparklineOptions(value?: unknown): unknown {
    if (value === undefined) return this.sparklineOptionsValue;
    this.sparklineOptionsValue = value;
    return this;
  }
  showSparklineOnly(value?: boolean): unknown {
    if (value === undefined) return this.sparklineOnlyValue ?? false;
    this.sparklineOnlyValue = value;
    return this;
  }
  sparklineOnlyValue?: boolean;
  override evaluate(_evaluator: unknown, _baseRow: number, _baseColumn: number, _actual: unknown): Style | null {
    return null;
  }
  override reset(): void { super.reset(); }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    if (this.sparklineTypeValue !== undefined) result.sparklineType = String(this.sparklineTypeValue).toUpperCase();
    if (this.sparklineOptionsValue !== undefined) result.sparklineOptions = serializeValue(this.sparklineOptionsValue);
    if (this.sparklineOnlyValue) result.showSparklineOnly = true;
    return result;
  }
}
