import type { GeomCtx } from './shape-geometry-types.ts';
import { min, polygon } from './shape-path-primitives.ts';
import { shapePathConnectors } from './shape-path-connectors.ts';
import { shapePathRectangles } from './shape-path-rectangles.ts';
import { shapePathPolygons } from './shape-path-polygon-presets.ts';
import { shapePathRounded } from './shape-path-rounded-presets.ts';
import { shapePathSymbols } from './shape-path-symbol-presets.ts';
import { shapePathButtons } from './shape-path-button-presets.ts';
import { shapePathRibbons } from './shape-path-ribbon-presets.ts';
import { shapePathFlowchart } from './shape-path-flowchart.ts';
import { shapePathStars } from './shape-path-star-presets.ts';
import { shapePathCallouts } from './shape-path-callout-presets.ts';
import { shapePathArrows } from './shape-path-arrow-presets.ts';

import { arrowHead } from './shape-geometry-paint.ts';
import { paintFormControlBody } from './shape-control-paint.ts';

/*
 * AutoShape geometry: draws the preset shapes used by worksheet.shapes.
 * Every builder adds the shape outline to the current path of `ctx` inside
 * the box [x, y, x+w, y+h]. Coordinates are our own; no vendor geometry.
 */

export type Box = [number, number, number, number];

export interface ShapeControl {
  objectType: string;
  value?: unknown;
  linkedCell?: string;
  disabled?: boolean;
  items?: string[];
  options?: Record<string, unknown>;
}

/**
 * Draws the outline of one preset shape. `prst` is the public AutoShapeType
 * *name* (stable across versions) so unknown presets can fall back to the
 * rectangle outline.
 */
export function addShapePath(
  ctx: CanvasRenderingContext2D,
  prst: string,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const g: GeomCtx = { ctx, x, y, w, h };
  const a = min(w, h);
  if (shapePathConnectors(g, prst)) return;
  if (shapePathRectangles(g, prst, a)) return;
  if (shapePathPolygons(g, prst)) return;
  if (shapePathRounded(g, prst)) return;
  if (shapePathSymbols(g, prst)) return;
  if (shapePathButtons(g, prst)) return;
  if (shapePathRibbons(g, prst)) return;
  if (shapePathFlowchart(g, prst, a)) return;
  if (shapePathStars(g, prst)) return;
  if (shapePathCallouts(g, prst)) return;
  if (shapePathArrows(g, prst)) return;
  polygon(g, [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]);
  return;
}

/**
 * Fill + line painting for a shape. `prst` is the AutoShapeType name.
 * Exposed for the designer gallery thumbnails as well.
 */
export function paintShape(
  ctx: CanvasRenderingContext2D,
  opts: {
    prst: string;
    x: number;
    y: number;
    w: number;
    h: number;
    fill?: {
      color?: string | null;
      visible?: boolean;
      transparency?: number;
    } | null;
    line?: {
      color?: string | null;
      width?: number;
      visible?: boolean;
      dash?: number;
    } | null;
    rotation?: number;
    arrow?: { start?: boolean; end?: boolean };
  },
): void {
  const isLine = /Straight$|^line$|Elbow|Curved$|Connector|noHead/.test(
    opts.prst,
  );
  ctx.save();
  if (opts.rotation) {
    ctx.translate(opts.x + opts.w / 2, opts.y + opts.h / 2);
    ctx.rotate((opts.rotation * Math.PI) / 180);
    ctx.translate(-(opts.x + opts.w / 2), -(opts.y + opts.h / 2));
  }
  ctx.beginPath();
  addShapePath(ctx, opts.prst, opts.x, opts.y, opts.w, opts.h);
  const lineW = Math.max(
    0.25,
    opts.line?.visible === false ? 0 : (opts.line?.width ?? 2),
  );
  if (opts.fill?.visible !== false && !isLine) {
    ctx.globalAlpha =
      1 - Math.min(1, Math.max(0, (opts.fill?.transparency ?? 0) / 100));
    ctx.fillStyle = opts.fill?.color ?? 'transparent';
    ctx.fill('evenodd');
    ctx.globalAlpha = 1;
  }
  if (opts.line?.visible !== false || isLine) {
    ctx.strokeStyle = opts.line?.color ?? '#4a4a4a';
    ctx.lineWidth = lineW || 1;
    if (opts.line?.dash) ctx.setLineDash([lineW * 2.5, lineW * 2]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (opts.arrow?.end)
      arrowHead(ctx, opts.prst, opts.x, opts.y, opts.w, opts.h, 'end');
    if (opts.arrow?.start)
      arrowHead(ctx, opts.prst, opts.x, opts.y, opts.w, opts.h, 'start');
  }
  ctx.restore();
}

/** Renders the nine form-control object types onto the shape canvas. */
export function paintFormControl(
  ctx: CanvasRenderingContext2D,
  control: ShapeControl,
  caption: string,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  paintFormControlBody(ctx, control, caption, x, y, w, h);
}
