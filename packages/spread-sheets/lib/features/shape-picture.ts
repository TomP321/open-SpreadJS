import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/** Picture shape ("place over cells") with the trial's picture-format accessors. */
export class PictureShape extends ModelShape {
  pictureFormat(value?: JsonRecord): JsonRecord | this {
    // The extra model bag stores the picture-format record unchanged.
    if (value === undefined) return (this.extra.pictureFormat as JsonRecord) ?? {};
    this.extra.pictureFormat = value;
    return this;
  }
  geometryType(value?: string): string | this {
    if (value === undefined) return String(this.extra.geometryType ?? 'rect');
    this.extra.geometryType = String(value);
    return this;
  }
  override src(value?: string): string | null | this { return super.src(value); }
  override rotate(value?: number | string): number | void { return super.rotate(value); }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this { return super.style(value); }
  /** Natural size of the loaded bitmap (0 while it is still loading). */
  getOriginalWidth(): number { return ModelShape.imageCache.get(String(this.src() ?? ''))?.naturalWidth ?? 0; }
  getOriginalHeight(): number { return ModelShape.imageCache.get(String(this.src() ?? ''))?.naturalHeight ?? 0; }
}
