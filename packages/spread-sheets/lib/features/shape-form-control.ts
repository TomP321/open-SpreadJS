import { type ShapeControl } from './shape-geometry.ts';
import { type JsonRecord } from '../serialization.ts';
import { Shape } from './shape-handle.ts';

/** Form-control shape (`Check Box`, `Combo Box`, ...). */
export class FormControlShape extends Shape {
  enabled(value?: boolean): boolean | this {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return !(control?.disabled ?? false);
    if (control) this.control({ ...control, disabled: !value });
    return this;
  }
  // A no-argument fluent getter returns the control value rather than the receiver.
  formControlType(): string { return String((this.control() as ShapeControl | null)?.objectType ?? ''); }
  options(value?: JsonRecord): JsonRecord | this {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return control?.options ?? {};
    this.control({ ...(control ?? { objectType: 'Button' }), options: value });
    return this;
  }
  value(value?: unknown): unknown {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return control?.value;
    this.control({ ...(control ?? { objectType: 'Button' }), value });
    return this;
  }
}
