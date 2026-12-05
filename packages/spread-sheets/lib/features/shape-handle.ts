import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * Forma grafica con testo sovrapposta alle celle. Creala tramite sheet.shapes.add con una forma predefinita,
 * poi imposta testo, stile di riempimento/linea, rotazione o geometria basata su formule sull'oggetto restituito.
 * @example
 * const box = sheet.shapes.add('caption', GC.Spread.Sheets.Shapes.AutoShapeType.rectangle, 10, 10, 100, 40);
 * box.text('Summary');
 */
export class Shape extends ModelShape {
  /** Gets or sets the shape text. */
  text(value?: string): string | this {
    if (value === undefined) return String(this._shape.text ?? '');
    // The protected hook has a raw return type; this setter returns the fluent receiver.
    return this.prop('text', String(value)) as this;
  }
  /** Gets or sets the shape text color. */
  textColor(value?: string): string | this {
    if (value === undefined) return String(this._shape.textColor ?? '#000000');
    // The protected hook has a raw return type; this setter returns the fluent receiver.
    return this.prop('textColor', value) as this;
  }
  /** Flag della casella di testo; modificarlo non reimposta automaticamente lo stile di riempimento o della linea. */
  isTextBox(value?: boolean): boolean | this {
    return this.txBox(value);
  }
  // TASK 101: the trial declares these on `Shape` as well; our own members
  // delegate to the shared shape base instead of relying on inherited lookups.
  /** Memorizza gli aggiustamenti numerici della forma predefinita; il relativo renderer del core non li usa ancora. */
  adjustments(arrayValue?: number[]): number[] | this {
    return super.adjustments(arrayValue);
  }
  override getFormula(path: string): string | undefined {
    return super.getFormula(path);
  }
  override setFormula(path: string, formula: string): void {
    super.setFormula(path, formula);
  }
  /** Ruota in gradi; il setter restituisce void. */
  override rotate(value?: number | string): number | void {
    return super.rotate(value);
  }
  type(value?: number): number | this {
    return super.type(value);
  }
  /** Unisce i campi di riempimento e linea; i metadati del testo vengono solo memorizzati, non disegnati. Il getter restituisce riempimento/linea. */
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this {
    return super.style(value);
  }
}
