import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * A drawing linked to a cell range. Create with sheet.shapes.addCameraShape.
 * @remarks Partial: the live preview samples the current rendered canvas, not an independent
 * rendering of offscreen cells or another sheet.
 */
export class CameraShape extends ModelShape {
  /** Cell reference string, such as "=Sheet1!$A$1:$B$2"; reads null when unset. */
  range(value?: string): string | null | this { return this.cellRange(value); }
  /** Store a command name or callback. @remarks Partial: not dispatched by the core host or included in shape JSON. */
  doubleClickCommand(value?: string | ((...args: unknown[]) => unknown)): string | ((...args: unknown[]) => unknown) | this {
    // The command bag stores the public string or callback without normalization.
    if (value === undefined) return (this._shape2().doubleClickCommand as string | ((...args: unknown[]) => unknown)) ?? '';
    this._shape2().doubleClickCommand = value;
    return this;
  }
  override rotate(value?: number | string): number | void { return super.rotate(value); }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this { return super.style(value); }
  /** Extra keys that are not part of the shared shape defaults live beside them. */
  private _shape2(): JsonRecord { return this.extra; }
}
