import { ConditionRuleBase, ScaleType, Condition } from './cf-base.ts';
import { Range, Style } from '../primitives.ts';
import { type JsonRecord } from '../serialization.ts';
import { writeScaleRuleJSON, readScaleRuleJSON } from './cf-scale-json.ts';

/** The private field stores backing the paired `min*`/`mid*`/`max*` accessors of `ScaleRule`. */
type ScaleRuleField =
  | 'minTypeValue'
  | 'minValueValue'
  | 'minColorValue'
  | 'midTypeValue'
  | 'midValueValue'
  | 'midColorValue'
  | 'maxTypeValue'
  | 'maxValueValue'
  | 'maxColorValue';

/**
 * Scala di colori a due o tre punti di riferimento. Ogni punto ha un tipo di limite, un valore e
 * un colore; il calcolo della visualizzazione del foglio determina i colori dalle statistiche dell’intervallo.
 */
export class ScaleRule extends ConditionRuleBase {
  minTypeValue = ScaleType.lowestValue;
  minValueValue: number | string = 0;
  minColorValue = '';
  midTypeValue = ScaleType.percent;
  midValueValue: number | string = 0;
  midColorValue = '';
  maxTypeValue = ScaleType.highestValue;
  maxValueValue: number | string = 0;
  maxColorValue = '';
  constructor(
    ruleType: number,
    minType?: number,
    minValue?: number | string,
    minColor?: string,
    midType?: number,
    midValue?: number | string,
    midColor?: string,
    maxType?: number,
    maxValue?: number | string,
    maxColor?: string,
    ranges?: Range[],
  ) {
    super(ruleType, undefined, ranges);
    if (minType !== undefined) this.minTypeValue = minType;
    if (minValue !== undefined) {
      this.minValueValue = minValue;
      this._minValueSet = true;
    }
    if (minColor !== undefined) this.minColorValue = minColor;
    if (midType !== undefined) this.midTypeValue = midType;
    // TASK 149b (official probes both paths): the API `add3ScaleRule(…, 50, …)` STORES the midpoint
    // (getter answers 50) but its toJSON never carries `midValue`; only an explicit later
    // assignment (the `midValue()` setter or JSON read — the official dialog path, which commits
    // the widget value "50") serializes it. So the constructor argument must not mark it as set.
    if (midValue !== undefined) this.midValueValue = midValue;
    if (midColor !== undefined) this.midColorValue = midColor;
    if (maxType !== undefined) this.maxTypeValue = maxType;
    if (maxValue !== undefined) {
      this.maxValueValue = maxValue;
      this._maxValueSet = true;
    }
    if (maxColor !== undefined) this.maxColorValue = maxColor;
  }
  /* Trial (TASK 75 sweep): the scale `*Value` fields serialize only when explicitly
   * assigned — a preset created with automatic types carries types + colours alone. */
  protected _minValueSet = false;
  private _midValueSet = false;
  protected _maxValueSet = false;
  /** Read or write one of the nine scale values (typed instead of a dynamic `this[key]` poke). */
  private prop<K extends ScaleRuleField>(
    this: ScaleRule,
    key: K,
    value?: ScaleRule[K],
  ): unknown {
    if (value === undefined) return this[key];
    this[key] = value;
    if (key === 'minValueValue') this._minValueSet = true;
    if (key === 'midValueValue') this._midValueSet = true;
    if (key === 'maxValueValue') this._maxValueSet = true;
    return this;
  }
  override createCondition(): Condition {
    return super.createCondition();
  }
  minType(value?: number): unknown {
    return this.prop('minTypeValue', value);
  }
  minValue(value?: number): unknown {
    return this.prop('minValueValue', value);
  }
  minColor(value?: string): unknown {
    return this.prop('minColorValue', value);
  }
  midType(value?: number): unknown {
    return this.prop('midTypeValue', value);
  }
  /** Il punto centrale passato al costruttore non viene serializzato fino all’assegnazione esplicita tramite questo setter o il caricamento JSON. */
  midValue(value?: number): unknown {
    return this.prop('midValueValue', value);
  }
  midColor(value?: string): unknown {
    return this.prop('midColorValue', value);
  }
  maxType(value?: number): unknown {
    return this.prop('maxTypeValue', value);
  }
  maxValue(value?: number): unknown {
    return this.prop('maxValueValue', value);
  }
  maxColor(value?: string): unknown {
    return this.prop('maxColorValue', value);
  }
  override stopIfTrue(value?: boolean): boolean | this {
    return super.stopIfTrue(value);
  }
  /** Restituisce sempre null; i colori della scala vengono invece calcolati dalla raccolta durante la valutazione della visualizzazione. */
  override evaluate(): Style | null {
    return null;
  }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    return writeScaleRuleJSON.call(this, result);
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    readScaleRuleJSON.call(this, json);
  }
}
