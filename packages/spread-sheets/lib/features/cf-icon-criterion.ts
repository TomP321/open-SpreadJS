import { type JsonRecord } from '../serialization.ts';
import { CF } from './cf-base.ts';

/**
 * Soglia che separa due fasce di valori associate a icone adiacenti. Se il flag di confronto vale true,
 * include l’uguaglianza; le soglie percentuali usano l’ampiezza dell’intervallo, i percentili la distribuzione dei valori.
 * @remarks Parziale: per le soglie espresse come formula il calcolo della visualizzazione converte semplicemente il valore fornito in un numero.
 */
export class IconCriterion {
  constructor(
    public isGreaterThanOrEqualTo: boolean,
    public iconValueType: number,
    public iconValue: unknown,
  ) {}
  toJSON(): JsonRecord {
    return {
      isGreaterThanOrEqualTo: this.isGreaterThanOrEqualTo,
      iconValueType: this.iconValueType,
      iconValue: this.iconValue,
    };
  }
}

export function iconCount(iconSet: number | string): number {
  // TASK 115: a string icon-set name (`'3TrafficLights1'` — stored verbatim by the
  // reference when passed) carries its count in the leading digit.
  if (typeof iconSet === 'string')
    return Math.max(3, Math.min(5, Number(iconSet[0]) || 3));
  if (iconSet === CF.IconSetType.noIcons) return 0; // battery 5b `icon_noIcons`: no criteria, no icons
  if (iconSet <= 9) return 3;
  if (iconSet <= 14) return 4;
  return 5;
}
