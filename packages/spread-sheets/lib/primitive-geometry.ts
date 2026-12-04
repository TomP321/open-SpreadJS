import { instanceProperties } from './not-implemented.ts';

/** Pair of x/y coordinates, used for grid and rendering geometry. */
export class Point {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
  /** Returns a new point with the same coordinates. */
  clone(): Point {
    return new Point(this.x, this.y);
  }
}

/** A rectangle defined by its top-left corner, width and height. */
export class Rect {
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {}
  /** True when (x, y) falls strictly inside the rectangle. */
  contains(x: number, y: number): boolean {
    return x > this.x && x < this.x + this.width && y > this.y && y < this.y + this.height;
  }
  /** True when the given rectangle shares area with this one. */
  intersect(x: number, y: number, width: number, height: number): boolean {
    return x < this.x + this.width && x + width > this.x && y < this.y + this.height && y + height > this.y;
  }
  /** True when the given rectangle shares area with this one. */
  intersectRect(rect: Rect): boolean {
    return !!rect && this.intersect(rect.x, rect.y, rect.width, rect.height);
  }
  /** The shared area of the two rectangles, or null when they do not intersect. */
  getIntersectRect(rect: Rect): Rect | null {
    if (!this.intersectRect(rect)) return null;
    const x = Math.max(this.x, rect.x),
      y = Math.max(this.y, rect.y);
    return new Rect(x, y, Math.min(this.x + this.width, rect.x + rect.width) - x, Math.min(this.y + this.height, rect.y + rect.height) - y);
  }
}
instanceProperties(Rect, 'x', 'y', 'width', 'height');
