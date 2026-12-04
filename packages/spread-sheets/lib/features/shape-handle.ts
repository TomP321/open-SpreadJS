import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * Shape handle: `ModelShape` plus the text accessors. The official d.ts declares `text()` only
 * on `Shape` (live trial probe 2026-11-20: `PictureShape`, `CameraShape` and `ConnectorShape`
 * instances answer no `text` member at all), so text-bearing behavior lives here and
 * `FormControlShape` inherits it through `Shape`.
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
  /** Text-box flag (public name of `txBox`). */
  isTextBox(value?: boolean): boolean | this { return this.txBox(value); }
  // TASK 101: the trial declares these on `Shape` as well; our own members
  // delegate to the shared shape base instead of relying on inherited lookups.
  adjustments(arrayValue?: number[]): number[] | this { return super.adjustments(arrayValue); }
  override getFormula(path: string): string | undefined { return super.getFormula(path); }
  override setFormula(path: string, formula: string): void { super.setFormula(path, formula); }
  override rotate(value?: number | string): number | void { return super.rotate(value); }
  type(value?: number): number | this { return super.type(value); }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this { return super.style(value); }
}
