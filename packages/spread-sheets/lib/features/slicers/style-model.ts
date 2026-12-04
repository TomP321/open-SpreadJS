import type { JsonRecord } from '../../serialization.ts';
import { SlicerStyleInfo } from './style-info.ts';

/** What a slicer-style slot getter returns: a materialised info, raw JSON or nothing. */
export type SlicerStyleInfoValue = SlicerStyleInfo | JsonRecord | undefined;

export class SlicerStyle {
  protected bag: Record<string, unknown> = {};
  protected static keys: readonly string[] = [
    'wholeSlicerStyle', 'headerStyle',
    'selectedItemWithDataStyle', 'selectedItemWithNoDataStyle',
    'unSelectedItemWithDataStyle', 'unSelectedItemWithNoDataStyle',
    'hoveredSelectedItemWithDataStyle', 'hoveredSelectedItemWithNoDataStyle',
    'hoveredUnSelectedItemWithDataStyle', 'hoveredUnSelectedItemWithNoDataStyle',
  ];
  constructor() { /* accessors populate the bag */ }
  name(value?: string): string | undefined | this {
    if (value === undefined) return this.bag.name as string | undefined;
    this.bag.name = value;
    return this;
  }
  protected accessor(key: string, value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfo | JsonRecord | undefined | this {
    if (value === undefined) return this.info(key);
    this.bag[key] = value;
    return this;
  }
  /** Materialised style info for the painter (creates it from stored JSON on demand). */
  info(key: string): SlicerStyleInfo | undefined {
    const stored = this.bag[key];
    if (!stored) return undefined;
    if (stored instanceof SlicerStyleInfo) return stored;
    const info = new SlicerStyleInfo();
    info.fromJSON(stored as JsonRecord);
    this.bag[key] = info;
    return info;
  }
  headerStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this { return this.accessor('headerStyle', value); }
  wholeSlicerStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this { return this.accessor('wholeSlicerStyle', value); }
  selectedItemWithDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this { return this.accessor('selectedItemWithDataStyle', value); }
  selectedItemWithNoDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('selectedItemWithNoDataStyle', value);
  }
  unSelectedItemWithDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('unSelectedItemWithDataStyle', value);
  }
  unSelectedItemWithNoDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('unSelectedItemWithNoDataStyle', value);
  }
  hoveredSelectedItemWithDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('hoveredSelectedItemWithDataStyle', value);
  }
  hoveredSelectedItemWithNoDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('hoveredSelectedItemWithNoDataStyle', value);
  }
  hoveredUnSelectedItemWithDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('hoveredUnSelectedItemWithDataStyle', value);
  }
  hoveredUnSelectedItemWithNoDataStyle(value?: SlicerStyleInfo | JsonRecord): SlicerStyleInfoValue | this {
    return this.accessor('hoveredUnSelectedItemWithNoDataStyle', value);
  }
  toJSON(): JsonRecord {
    const result: JsonRecord = {};
    if (this.bag.name !== undefined) result.name = this.bag.name as string;
    for (const key of (this.constructor as typeof SlicerStyle).keys) {
      const stored = this.bag[key];
      if (!stored) continue;
      result[key] = stored instanceof SlicerStyleInfo ? stored.toJSON() : stored;
    }
    return result;
  }
  fromJSON(data: JsonRecord): void {
    this.bag = {};
    if (!data || typeof data !== 'object') return;
    if (typeof data.name === 'string') this.bag.name = data.name;
    for (const key of (this.constructor as typeof SlicerStyle).keys) if (data[key]) this.bag[key] = { ...(data[key] as JsonRecord) };
  }
  static _fromBuiltin(json: JsonRecord): SlicerStyle {
    const style = new SlicerStyle();
    style.fromJSON(json);
    return style;
  }
}
