import { ScaleRule } from './cf-scale-rule.ts';
import { Style, Range } from '../primitives.ts';
import { RuleType } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';
import { writeDataBarJSON, readDataBarJSON } from './cf-data-bar-json.ts';

/**
 * Numeric range visualization using an in-cell bar. The lower and upper
 * scale bounds determine the bar length; negative ranges may introduce a zero axis.
 */
export class DataBarRule extends ScaleRule {
  colorValue = '#638ec6';
  /** Bar geometry is evaluated by the collection, not by the ordinary style predicate. */
  override evaluate(): Style | null { return null; }
  constructor(
    minType: number,
    minValue: number | string,
    maxType: number,
    maxValue: number | string,
    color: string,
    ranges: Range[],
  ) {
    super(RuleType.dataBarRule, minType, minValue, undefined, undefined, undefined, undefined, maxType, maxValue, undefined, ranges);
    this.colorValue = color;
    // TASK 115: the trial's DataBarRule reports `null` (not a default) for the scale slots it
    // never uses — mid* and the min/max colours stay null unless explicitly set (probe off-cf1:
    // reading a 2-cfvo dataBar gives minColor/midColor/midType/midValue/maxColor === null).
    // Preserve runtime null in unused slots without widening the published field types.
    this.midTypeValue = null as unknown as number;
    this.midValueValue = null as unknown as number | string;
    this.midColorValue = null as unknown as string;
    this.minColorValue = null as unknown as string;
    this.maxColorValue = null as unknown as string;
  }
  color(value?: string): unknown {
    if (value === undefined) return this.colorValue;
    this.colorValue = value;
    return this;
  }
  /** Selects gradient rather than solid fill; defaults to true. */
  gradient(value?: boolean): unknown {
    if (value === undefined) return this.gradientValue ?? true;
    this.gradientValue = value;
    return this;
  }
  gradientValue?: boolean;
  /** When true, suppresses the formatted cell value beside the bar. */
  showBarOnly(value?: boolean): unknown {
    if (value === undefined) return this.showBarOnlyValue ?? false;
    this.showBarOnlyValue = value;
    return this;
  }
  showBarOnlyValue?: boolean;
  showBorder(value?: boolean): unknown {
    if (value === undefined) return this.showBorderValue ?? false;
    this.showBorderValue = value;
    return this;
  }
  showBorderValue?: boolean;
  borderColor(value?: string): unknown {
    if (value === undefined) return this.borderColorValue;
    this.borderColorValue = value;
    return this;
  }
  borderColorValue?: string;
  negativeFillColor(value?: string): unknown {
    if (value === undefined) return this.negativeFillColorValue;
    this.negativeFillColorValue = value;
    return this;
  }
  negativeFillColorValue?: string;
  /** Enables the custom negative fill; the visual evaluator otherwise uses red. */
  useNegativeFillColor(value?: boolean): unknown {
    if (value === undefined) return this.useNegativeFillColorValue ?? false;
    this.useNegativeFillColorValue = value;
    return this;
  }
  useNegativeFillColorValue?: boolean;
  negativeBorderColor(value?: string): unknown {
    if (value === undefined) return this.negativeBorderColorValue;
    this.negativeBorderColorValue = value;
    return this;
  }
  negativeBorderColorValue?: string;
  /** Enables a separate negative border color rather than the normal border. */
  useNegativeBorderColor(value?: boolean): unknown {
    if (value === undefined) return this.useNegativeBorderColorValue ?? false;
    this.useNegativeBorderColorValue = value;
    return this;
  }
  useNegativeBorderColorValue?: boolean;
  axisColor(value?: string): unknown {
    if (value === undefined) return this.axisColorValue ?? 'black';
    this.axisColorValue = value;
    return this;
  }
  axisColorValue?: string;
  /** Partial: defaults to automatic; none does not suppress the negative-range axis. */
  axisPosition(value?: number): unknown {
    if (value === undefined) return this.axisPositionValue ?? 0;
    this.axisPositionValue = value;
    return this;
  }
  axisPositionValue?: number;
  /** Selects left-to-right (default) or right-to-left bar growth using BarDirection. */
  dataBarDirection(value?: number): unknown {
    if (value === undefined) return this.directionValue ?? 0;
    this.directionValue = value;
    return this;
  }
  directionValue?: number;
  override toJSON(): JsonRecord {
    const base = super.toJSON();
    return writeDataBarJSON.call(this, base);
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    readDataBarJSON.call(this, json);
  }
}
