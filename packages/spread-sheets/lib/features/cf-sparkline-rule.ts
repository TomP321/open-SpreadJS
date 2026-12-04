import { ConditionRuleBase } from './cf-base.ts';
import { Range, Style } from '../primitives.ts';
import { type JsonRecord, serializeValue } from '../serialization.ts';

/**
 * Stores a conditional sparkline's type, options and display flag.
 * @remarks Partial: the conditional-format visual evaluator does not draw sparklines;
 * JSON loading through the collection does not restore a SparklineRule instance.
 */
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
  /** Stores a request to hide the cell value; not applied by conditional-format rendering. */
  showSparklineOnly(value?: boolean): unknown {
    if (value === undefined) return this.sparklineOnlyValue ?? false;
    this.sparklineOnlyValue = value;
    return this;
  }
  sparklineOnlyValue?: boolean;
  /** No style evaluation is implemented for sparkline rules; always returns null. */
  override evaluate(_evaluator: unknown, _baseRow: number, _baseColumn: number, _actual: unknown): Style | null {
    return null;
  }
  override reset(): void { super.reset(); }
  /** Writes type, options and display flag, but does not include rule ranges. */
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    if (this.sparklineTypeValue !== undefined) result.sparklineType = String(this.sparklineTypeValue).toUpperCase();
    if (this.sparklineOptionsValue !== undefined) result.sparklineOptions = serializeValue(this.sparklineOptionsValue);
    if (this.sparklineOnlyValue) result.showSparklineOnly = true;
    return result;
  }
}
