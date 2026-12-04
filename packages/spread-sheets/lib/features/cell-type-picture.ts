import { asRecord } from '../object-access.ts';
import { Base } from './cell-type-base.ts';
import type { JsonRecord } from '../serialization.ts';
import { cachedImage } from './image-cache.ts';

/**
 * In-cell image renderer, exposed as CellTypes.Picture at runtime.
 * @remarks Only loaded images are drawn; error/alternate text and custom alignment
 * are stored but not painted. This runtime extension is not in the published contract.
 */
export class Picture extends Base {
  override typeName = '15';
  private props: JsonRecord = {
    src: '', altText: '', errorText: '', stretch: 0, alignLeft: 0, alignTop: 0, alignRight: 0, alignBottom: 0,
    keepAspect: true, showInPrint: true,
  };
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  src(value?: string): unknown { return this.prop('src', value); }
  altText(value?: string): unknown { return this.prop('altText', value); }
  errorText(value?: string): unknown { return this.prop('errorText', value); }
  /** When keepAspect is true, code 3 keeps the original size; other codes fit the image inside the cell. */
  stretch(value?: number): unknown { return this.prop('stretch', value); }
  /** Preserves aspect ratio when true; otherwise stretches across the cell rectangle. */
  keepAspect(value?: boolean): unknown { return this.prop('keepAspect', value); }
  override paint(ctx: CanvasRenderingContext2D, _value: unknown, x: number, y: number, w: number, h: number): void {
    const src = String(this.props.src ?? '');
    if (!src) return;
    const image = cachedImage(src, () => undefined);
    if (!image || !image.complete || !image.naturalWidth) return;
    const keep = this.props.keepAspect !== false;
    const stretch = Number(this.props.stretch ?? 0);
    let width = w, height = h;
    if (keep) {
      const scale = stretch === 3 ? 1 : Math.min(w / image.naturalWidth, h / image.naturalHeight);
      width = image.naturalWidth * scale;
      height = image.naturalHeight * scale;
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 1, y - 1, w + 2, h + 2); ctx.clip();
    ctx.drawImage(image, x + (w - width) / 2, y + (h - height) / 2, width, height);
    ctx.restore();
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const [key, value] of Object.entries(this.props)) if (value !== undefined && value !== '') result[key] = value;
    return result;
  }
  override fromJSON(json: unknown): void {
    const data = asRecord(json);
    for (const key of Object.keys(this.props)) if (data[key] !== undefined) this.props[key] = data[key];
  }
}
