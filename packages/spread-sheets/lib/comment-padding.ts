/** The padding record a comment accepts: a `Padding` instance or a plain four-side object. */
export interface PaddingLike {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

/**
 * Quattro misure in pixel per i margini interni della nota, nell'ordine alto, destra, basso, sinistra.
 * I lati omessi valgono 0; usa toString() per ottenere la proprietà CSS padding abbreviata.
 */
export class Padding implements PaddingLike {
  top: number;
  right: number;
  bottom: number;
  left: number;
  constructor(top?: number, right?: number, bottom?: number, left?: number) {
    this.top = Number(top ?? 0);
    this.right = Number(right ?? 0);
    this.bottom = Number(bottom ?? 0);
    this.left = Number(left ?? 0);
  }
  /** Copy of this padding as a new `Padding` (the reference answers a distinct object). */
  clone(): Padding {
    return new Padding(this.top, this.right, this.bottom, this.left);
  }
  /** CSS shorthand: `top right bottom left`, in pixels. */
  toString(): string {
    return `${this.top}px ${this.right}px ${this.bottom}px ${this.left}px`;
  }
}
