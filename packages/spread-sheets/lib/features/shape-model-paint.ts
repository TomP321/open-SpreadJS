import {
  paintFormControl,
  paintShape,
  type ShapeControl,
} from './shape-geometry.ts';
import { type WorkbookRenderer } from '../rendering.ts';
import { resolveColor } from '../colors.ts';
import { type ShapeFill, type ShapeLine } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';
import { type ModelShapeState } from './shape-model-state.ts';

export function modelShapePaint(
  receiver: ModelShape,
  view: WorkbookRenderer,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ModelShapeState;
  const canvas = state.canvas;
  if (!canvas) return;
  const dpr = window.devicePixelRatio ?? 1;
  const w = Math.max(2, Math.round(Number(state.width()) * view.zoom));
  const h = Math.max(2, Math.round(Number(state.height()) * view.zoom));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  state.paintTo(ctx, w, h);
}

export function modelShapePaintTo(
  receiver: ModelShape,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ModelShapeState;
  // The no-argument control getter returns a model value; preserve both virtual calls.
  if (state.control()) {
    paintFormControl(
      ctx,
      state.control() as ShapeControl,
      String(state._shape.text ?? ''),
      0,
      0,
      w,
      h,
    );
    return;
  }
  if (state.isPicture() || state.isCamera()) {
    state._paintCameraChrome(state._sheet?._view(), ctx, w, h);
    return;
  }
  paintShape(ctx, {
    prst: state.preset(),
    x: 0,
    y: 0,
    w,
    h,
    // No-argument fluent getters return style values rather than the receiver.
    fill: state.fill() as ShapeFill,
    line: state.line() as ShapeLine,
    rotation: 0,
    arrow: state.arrowHeads(),
  });
  state._paintText(ctx, w, h);
}

export function modelShapePaintText(
  receiver: ModelShape,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ModelShapeState;
  const text = String(state._shape.text ?? '');
  if (!text || state.isCamera() || state.isPicture()) return;
  const size = Number(state._shape.fontSize) || 12;
  ctx.fillStyle = resolveColor(String(state._shape.textColor ?? '#000000'));
  ctx.font = `${size}px ${String(state._shape.fontFamily ?? 'Calibri')}, sans-serif`;
  ctx.textBaseline = 'middle';
  const alignment = String(state._shape.textAlignment ?? 'center');
  let textX: number;
  switch (alignment) {
    case 'left':
      ctx.textAlign = 'left';
      textX = 4;
      break;
    case 'right':
      ctx.textAlign = 'right';
      textX = w - 4;
      break;
    default:
      ctx.textAlign = 'center';
      textX = w / 2;
  }
  const lines = text.split('\n');
  const lineH = size * 1.25;
  const top = h / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, textX, top + i * lineH));
}
