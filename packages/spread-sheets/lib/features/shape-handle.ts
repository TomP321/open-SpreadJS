import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * A text-bearing drawing shape above the cells. Create through sheet.shapes.add with a preset,
 * then set text, fill/line style, rotation or formula-backed geometry on the returned handle.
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
  /** Text-box flag; changing it does not itself reset fill or line style. */
  isTextBox(value?: boolean): boolean | this { return this.txBox(value); }
  // TASK 101: the trial declares these on `Shape` as well; our own members
  // delegate to the shared shape base instead of relying on inherited lookups.
  /** Store numeric preset adjustments; the core preset painter does not use them yet. */
  adjustments(arrayValue?: number[]): number[] | this { return super.adjustments(arrayValue); }
  override getFormula(path: string): string | undefined { return super.getFormula(path); }
  override setFormula(path: string, formula: string): void { super.setFormula(path, formula); }
  /** Rotate in degrees; setter returns void. */
  override rotate(value?: number | string): number | void { return super.rotate(value); }
  type(value?: number): number | this { return super.type(value); }
  /** Merge fill and line fields; text metadata is only stored, not painted. Getter returns fill/line. */
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this { return super.style(value); }
}
