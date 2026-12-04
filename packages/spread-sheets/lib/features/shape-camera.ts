import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/** Camera shape: a live mirror of a cell range (`range()` is the public accessor). */
export class CameraShape extends ModelShape {
  range(value?: string): string | null | this { return this.cellRange(value); }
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
