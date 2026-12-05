import { asRecord } from '../object-access.ts';
import { Base } from './cell-type-base.ts';
import type { JsonRecord } from '../serialization.ts';
import { cachedImage } from './image-cache.ts';

/**
 * Renderer di immagini nella cella, esposto a runtime come CellTypes.Picture.
 * @remarks Vengono disegnate solo le immagini caricate; testo di errore/alternativo e allineamento personalizzato
 * vengono memorizzati ma non disegnati. Questa estensione runtime non è nel contratto pubblicato.
 */
export class Picture extends Base {
  override typeName = '15';
  private props: JsonRecord = {
    src: '',
    altText: '',
    errorText: '',
    stretch: 0,
    alignLeft: 0,
    alignTop: 0,
    alignRight: 0,
    alignBottom: 0,
    keepAspect: true,
    showInPrint: true,
  };
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  src(value?: string): unknown {
    return this.prop('src', value);
  }
  altText(value?: string): unknown {
    return this.prop('altText', value);
  }
  errorText(value?: string): unknown {
    return this.prop('errorText', value);
  }
  /** Quando keepAspect è true, il codice 3 conserva la dimensione originale; gli altri adattano l'immagine alla cella. */
  stretch(value?: number): unknown {
    return this.prop('stretch', value);
  }
  /** Se true conserva le proporzioni; altrimenti estende l'immagine al rettangolo della cella. */
  keepAspect(value?: boolean): unknown {
    return this.prop('keepAspect', value);
  }
  override paint(
    ctx: CanvasRenderingContext2D,
    _value: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const src = String(this.props.src ?? '');
    if (!src) return;
    const image = cachedImage(src, () => undefined);
    if (!image || !image.complete || !image.naturalWidth) return;
    const keep = this.props.keepAspect !== false;
    const stretch = Number(this.props.stretch ?? 0);
    let width = w,
      height = h;
    if (keep) {
      const scale =
        stretch === 3
          ? 1
          : Math.min(w / image.naturalWidth, h / image.naturalHeight);
      width = image.naturalWidth * scale;
      height = image.naturalHeight * scale;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 1, y - 1, w + 2, h + 2);
    ctx.clip();
    ctx.drawImage(
      image,
      x + (w - width) / 2,
      y + (h - height) / 2,
      width,
      height,
    );
    ctx.restore();
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const [key, value] of Object.entries(this.props))
      if (value !== undefined && value !== '') result[key] = value;
    return result;
  }
  override fromJSON(json: unknown): void {
    const data = asRecord(json);
    for (const key of Object.keys(this.props))
      if (data[key] !== undefined) this.props[key] = data[key];
  }
}
