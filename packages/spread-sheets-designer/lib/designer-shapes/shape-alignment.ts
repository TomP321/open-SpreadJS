import type { DesignerShape } from '../core-internals.ts';

/** Turn the selected shapes by a quarter turn (trial: Rotate Right/Left 90°). */
export function rotateSelected(selected: DesignerShape[], delta: number): void {
  for (const shape of selected) {
    const next = (Number(shape.rotation() ?? 0) + delta) % 360;
    shape.rotation(((next % 360) + 360) % 360);
  }
}

/**
 * Distribute the selected shapes evenly inside their bounding box
 * (Shape Format ▸ Align ▸ Distribute Horizontally / Vertically).
 */
export function distributeSelected(
  selected: DesignerShape[],
  axis: 'horizontal' | 'vertical',
): void {
  if (selected.length < 3) return;
  const box = selected.map((shape) => ({
    shape,
    x: Number(shape.x()),
    y: Number(shape.y()),
    w: Number(shape.width()),
    h: Number(shape.height()),
  }));
  const start =
    axis === 'horizontal'
      ? Math.min(...box.map((b) => b.x))
      : Math.min(...box.map((b) => b.y));
  const end =
    axis === 'horizontal'
      ? Math.max(...box.map((b) => b.x + b.w))
      : Math.max(...box.map((b) => b.y + b.h));
  const size =
    axis === 'horizontal'
      ? (b: { w: number; h: number }) => b.w
      : (b: { w: number; h: number }) => b.h;
  const total = box.reduce((sum, b) => sum + size(b), 0);
  const gap = (end - start - total) / (box.length - 1);
  box.sort((a, b) => (axis === 'horizontal' ? a.x - b.x : a.y - b.y));
  let cursor = start;
  for (const item of box) {
    if (axis === 'horizontal') item.shape.x(Math.round(cursor));
    else item.shape.y(Math.round(cursor));
    cursor += size(item) + gap;
  }
}

/** Align the selected shapes along an axis of their common bounding box. */
export function alignSelectedShapes(
  selected: DesignerShape[],
  mode: string,
): void {
  if (selected.length < 2) return;
  // The public Shape contract positions with x()/y() (left/top are constructor args).
  const bounds = selected.map((shape) => ({
    left: Number(shape.x()),
    top: Number(shape.y()),
    width: Number(shape.width()),
    height: Number(shape.height()),
  }));
  const left = Math.min(...bounds.map((bound) => bound.left));
  const right = Math.max(...bounds.map((bound) => bound.left + bound.width));
  const top = Math.min(...bounds.map((bound) => bound.top));
  const bottom = Math.max(...bounds.map((bound) => bound.top + bound.height));
  selected.forEach((shape, index) => {
    const bound = bounds[index];
    switch (mode) {
      case 'left':
        shape.x(left);
        break;
      case 'right':
        shape.x(right - bound.width);
        break;
      case 'center':
        shape.x(Math.round((left + right) / 2 - bound.width / 2));
        break;
      case 'top':
        shape.y(top);
        break;
      case 'bottom':
        shape.y(bottom - bound.height);
        break;
      case 'middle':
        shape.y(Math.round((top + bottom) / 2 - bound.height / 2));
        break;
    }
  });
}
