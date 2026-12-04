import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';

export function shapeBaseToImageSrc(receiver: ShapeBase): string {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
    const width = Number((receiver as ShapeBase).width()), height = Number((receiver as ShapeBase).height());
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return '';
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width)) + 6;
    canvas.height = Math.max(1, Math.round(height)) + 6;
    const context = canvas.getContext('2d');
    if (!context) return '';
    context.translate(3, 3);
    state.paintTo(context, Math.round(width), Math.round(height));
    try { return canvas.toDataURL('image/png'); } catch { return ''; }
  }
