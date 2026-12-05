import { instanceProperties } from './not-implemented.ts';

/** Coppia di coordinate x/y usata per la geometria della griglia e del rendering. */
export class Point {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
  /** Restituisce un nuovo punto con le stesse coordinate. */
  clone(): Point {
    return new Point(this.x, this.y);
  }
}

/** Rettangolo definito dall’angolo in alto a sinistra, dalla larghezza e dall’altezza. */
export class Rect {
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {}
  /** True se (x, y) è strettamente all’interno del rettangolo. */
  contains(x: number, y: number): boolean {
    return (
      x > this.x &&
      x < this.x + this.width &&
      y > this.y &&
      y < this.y + this.height
    );
  }
  /** True se il rettangolo indicato ha un’area in comune con questo. */
  intersect(x: number, y: number, width: number, height: number): boolean {
    return (
      x < this.x + this.width &&
      x + width > this.x &&
      y < this.y + this.height &&
      y + height > this.y
    );
  }
  /** True se il rettangolo indicato ha un’area in comune con questo. */
  intersectRect(rect: Rect): boolean {
    return !!rect && this.intersect(rect.x, rect.y, rect.width, rect.height);
  }
  /** Area in comune tra i due rettangoli, oppure null se non si intersecano. */
  getIntersectRect(rect: Rect): Rect | null {
    if (!this.intersectRect(rect)) return null;
    const x = Math.max(this.x, rect.x),
      y = Math.max(this.y, rect.y);
    return new Rect(
      x,
      y,
      Math.min(this.x + this.width, rect.x + rect.width) - x,
      Math.min(this.y + this.height, rect.y + rect.height) - y,
    );
  }
}
instanceProperties(Rect, 'x', 'y', 'width', 'height');
