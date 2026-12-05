import { Text } from './cell-type-text.ts';

/**
 * Cella di testo che memorizza una stringa di formato per valori di tipo oggetto.
 * @remarks Parziale: il rendering del testo e il JSON ereditati non usano l'impostazione formatString.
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
