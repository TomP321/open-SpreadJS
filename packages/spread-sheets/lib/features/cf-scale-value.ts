import { GC } from '../generated/enums.ts';
import { instanceProperties } from '../not-implemented.ts';

export type ScaleValueType =
  GC.Spread.Sheets.ConditionalFormatting.ScaleValueType;

/**
 * Descrittore modificabile di un singolo punto della scala: ne contiene l’interpretazione e il valore grezzo.
 * Entrambi i campi rimangono undefined se costruito senza argomenti.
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
