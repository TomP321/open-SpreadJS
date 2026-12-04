import { type JsonRecord } from '../serialization.ts';
import { CF } from './cf-base.ts';

/**
 * Threshold separating adjacent icon buckets. The comparison flag includes
 * equality when true; percent thresholds use the range span, percentiles use its distribution.
 * @remarks Formula thresholds are partial: the visual evaluator converts the supplied value to a number.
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
  if (typeof iconSet === 'string') return Math.max(3, Math.min(5, Number(iconSet[0]) || 3));
  if (iconSet === CF.IconSetType.noIcons) return 0; // battery 5b `icon_noIcons`: no criteria, no icons
  if (iconSet <= 9) return 3;
  if (iconSet <= 14) return 4;
  return 5;
}
