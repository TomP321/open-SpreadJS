import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * Oggetto grafico che disegna un'immagine sopra le celle, creato con sheet.shapes.addPictureShape.
 * Le dimensioni originali provengono dalla cache condivisa delle immagini; il posizionamento usa il rettangolo della forma.
 */
export class PictureShape extends ModelShape {
  /** Memorizza un record di formato. @remarks Parziale: il renderer della bitmap e il JSON della forma non applicano queste impostazioni. */
  pictureFormat(value?: JsonRecord): JsonRecord | this {
    // The extra model bag stores the picture-format record unchanged.
    if (value === undefined)
      return (this.extra.pictureFormat as JsonRecord) ?? {};
    this.extra.pictureFormat = value;
    return this;
  }
  /** Memorizza il nome della geometria (default rect). @remarks Parziale: non viene usato come tracciato di ritaglio né serializzato. */
  geometryType(value?: string): string | this {
    if (value === undefined) return String(this.extra.geometryType ?? 'rect');
    this.extra.geometryType = String(value);
    return this;
  }
  override src(value?: string): string | null | this {
    return super.src(value);
  }
  override rotate(value?: number | string): number | void {
    return super.rotate(value);
  }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this {
    return super.style(value);
  }
  /** Natural size of the loaded bitmap (0 while it is still loading). */
  getOriginalWidth(): number {
    return (
      ModelShape.imageCache.get(String(this.src() ?? ''))?.naturalWidth ?? 0
    );
  }
  /** Altezza intrinseca dell'immagine in pixel, o zero se non presente nella cache. */
  getOriginalHeight(): number {
    return (
      ModelShape.imageCache.get(String(this.src() ?? ''))?.naturalHeight ?? 0
    );
  }
}
