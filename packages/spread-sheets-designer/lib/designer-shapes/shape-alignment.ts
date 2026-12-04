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
export function distributeSelected(selected: DesignerShape[], axis: 'horizontal' | 'vertical'): void {
  if (selected.length < 3) return;
  const box = selected.map((shape) => ({ shape, x: Number(shape.x()), y: Number(shape.y()), w: Number(shape.width()), h: Number(shape.height()) }));
  const start = axis === 'horizontal' ? Math.min(...box.map((b) => b.x)) : Math.min(...box.map((b) => b.y));
  const end = axis === 'horizontal' ? Math.max(...box.map((b) => b.x + b.w)) : Math.max(...box.map((b) => b.y + b.h));
  const size = axis === 'horizontal' ? (b: { w: number; h: number }) => b.w : (b: { w: number; h: number }) => b.h;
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
export function alignSelectedShapes(selected: DesignerShape[], mode: string): void {
  if (selected.length < 2) return;
  // The public Shape contract positions with x()/y() (left/top are constructor args).
  const box = selected.map((shape) => ({ l: Number(shape.x()), t: Number(shape.y()), w: Number(shape.width()), h: Number(shape.height()) }));
  const minL = Math.min(...box.map((b) => b.l));
  const maxR = Math.max(...box.map((b) => b.l + b.w));
  const minT = Math.min(...box.map((b) => b.t));
  const maxB = Math.max(...box.map((b) => b.t + b.h));
  selected.forEach((shape, i) => {
    const b = box[i];
    if (mode === 'left') shape.x(minL);
    else if (mode === 'right') shape.x(maxR - b.w);
    else if (mode === 'center') shape.x(Math.round((minL + maxR) / 2 - b.w / 2));
    else if (mode === 'top') shape.y(minT);
    else if (mode === 'bottom') shape.y(maxB - b.h);
    else if (mode === 'middle') shape.y(Math.round((minT + maxB) / 2 - b.h / 2));
  });
}
