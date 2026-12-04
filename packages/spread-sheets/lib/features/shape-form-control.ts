import { type ShapeControl } from './shape-geometry.ts';
import { type JsonRecord } from '../serialization.ts';
import { Shape } from './shape-handle.ts';

/**
 * A shape carrying a form-control model (button, checkbox, list, etc.).
 * Create with sheet.shapes.addFormControl and read or update its stored value.
 * @remarks Partial: the core paints the control, but does not provide native input interaction
 * or automatic binding of the value to a worksheet cell.
 */
export class FormControlShape extends Shape {
  /** Invert the model disabled flag; defaults to true and writes are ignored if no control exists. */
  enabled(value?: boolean): boolean | this {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return !(control?.disabled ?? false);
    if (control) this.control({ ...control, disabled: !value });
    return this;
  }
  // A no-argument fluent getter returns the control value rather than the receiver.
  formControlType(): string { return String((this.control() as ShapeControl | null)?.objectType ?? ''); }
  /** Read or replace the options record; defaults to an empty object. */
  options(value?: JsonRecord): JsonRecord | this {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return control?.options ?? {};
    this.control({ ...(control ?? { objectType: 'Button' }), options: value });
    return this;
  }
  /** Read or set the control model value, not a cell value. Undefined is a getter. */
  value(value?: unknown): unknown {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return control?.value;
    this.control({ ...(control ?? { objectType: 'Button' }), value });
    return this;
  }
}
