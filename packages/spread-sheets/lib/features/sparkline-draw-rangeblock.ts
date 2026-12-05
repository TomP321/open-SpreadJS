import type { Record_ } from './sparkline-draw-options.ts';
import { areaOf, box } from './sparkline-draw-geometry.ts';
import { DEFAULT_SERIES } from './sparkline-draw-options.ts';
/** RANGEBLOCKSPARKLINE: a bar whose length comes from the data expression. */
export function drawRangeBlock(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
  amounts: number[],
): void {
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const thickness = Math.min(frame.h * 0.5, 10);
  const y = frame.y + (frame.h - thickness) / 2;
  box(ctx, frame.x, y, frame.w, thickness, '#d9d9d9');
  if (!amounts.length) return;
  const largest = Math.max(...amounts.map(Math.abs)) || 1;
  box(
    ctx,
    frame.x,
    y,
    frame.w * Math.max(0.02, Math.min(1, Math.abs(amounts[0]!) / largest)),
    thickness,
    DEFAULT_SERIES,
  );
}

/** The RANGEBLOCKSPARKLINE data expression evaluated over its template range. */
export function rangeBlockAmounts(value: Record_, sheet: unknown): number[] {
  const expression =
    typeof value.bindingObject === 'string' ? value.bindingObject : '';
  // Formula records carry the raw template coordinates; do not coerce custom records.
  const template = value.templateRange as
    { row?: number; col?: number } | undefined;
  // The painter accepts an unknown sheet, including structurally compatible custom hosts.
  const engine = (
    sheet as
      | {
          calcEngine?: {
            evaluateFormulaValue(
              context: unknown,
              formula: string,
              baseRow?: number,
              baseCol?: number,
            ): unknown;
          };
        }
      | undefined
  )?.calcEngine;
  if (!expression || !engine || !sheet) return [];
  const result = engine.evaluateFormulaValue(
    sheet,
    expression,
    template?.row ?? 0,
    template?.col ?? 0,
  );
  const walk = (item: unknown): number[] => {
    if (Array.isArray(item)) return item.flatMap(walk);
    return [typeof item === 'number' && Number.isFinite(item) ? item : 0];
  };
  return walk(result);
}
