import { Text } from './cell-type-text.ts';

/**
 * Text cell with a stored format string for object values.
 * @remarks Partial: inherited text rendering and JSON do not use the formatString setting.
 */
export class DataObject extends Text {
  // Trial type ids (probe f40ct6-registry): DataObject 18, RangeTemplate 16, Diagonal 20.
  override typeName = '18';
  private formatStringValue = '';
  constructor(format: string) {
    super();
    this.formatStringValue = format;
  }
  formatString(value?: string): string | this {
    if (value === undefined) return this.formatStringValue;
    this.formatStringValue = value;
    return this;
  }
}
