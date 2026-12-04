import { GC } from '../generated/enums.ts';
import { instanceProperties } from '../not-implemented.ts';

export type ScaleValueType = GC.Spread.Sheets.ConditionalFormatting.ScaleValueType;

/**
 * `ConditionalFormatting.ScaleValue`: the reference's two-field holder of one scale point.
 * Construction stores `type` (a `ScaleValueType`) and `value` as own enumerable fields, and a
 * no-argument construction leaves both `undefined` (probe f40ct3-scalevalue). It carries no
 * methods beyond the constructor in the reference either.
 */
export class ScaleValue {
  declare type: ScaleValueType;
  declare value: unknown;
  constructor(type?: ScaleValueType, value?: unknown) {
    if (type !== undefined) this.type = type;
    if (value !== undefined) this.value = value;
  }
}
// `type` and `value` are declared data properties in the contract: the accessors live on the
// prototype and a write stores the own field the trial answers (`new ScaleValue(0, 10)` owns both).
instanceProperties(ScaleValue, 'type', 'value');
