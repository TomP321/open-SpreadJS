import { GC } from '../generated/enums.ts';
import { instanceProperties } from '../not-implemented.ts';

export type ScaleValueType = GC.Spread.Sheets.ConditionalFormatting.ScaleValueType;

/**
 * Mutable descriptor for a single scale anchor: its interpretation and raw value.
 * Both fields remain undefined when constructed without arguments.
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
