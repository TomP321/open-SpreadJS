import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * A drawing that paints an image source above the cells, created with sheet.shapes.addPictureShape.
 * Original dimensions come from the shared image cache; placement uses the shape box.
 */
export class PictureShape extends ModelShape {
  /** Store a format record. @remarks Partial: the bitmap renderer and shape JSON do not apply these settings. */
  pictureFormat(value?: JsonRecord): JsonRecord | this {
    // The extra model bag stores the picture-format record unchanged.
    if (value === undefined) return (this.extra.pictureFormat as JsonRecord) ?? {};
    this.extra.pictureFormat = value;
    return this;
  }
  /** Store the geometry name (default rect). @remarks Partial: not used as a clipping path or serialized. */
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
  /** Intrinsic image height in pixels, or zero if not present in the cache. */
  getOriginalHeight(): number { return ModelShape.imageCache.get(String(this.src() ?? ''))?.naturalHeight ?? 0; }
}
