import { paintFormControl } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';

export const formControlPainter =
  (objectType: string) =>
  (ctx: CanvasRenderingContext2D, w: number, h: number): void => {
    const p = 3;
    paintFormControl(ctx, { objectType }, '', p, p, w - 2 * p, h - 2 * p);
  };
