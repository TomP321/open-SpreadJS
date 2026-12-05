import type { PaintContext } from './paint.ts';

export interface Plot {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function valueY(pc: PaintContext, value: number): number {
  const { plot } = pc.layout;
  const scale = pc.model.scale;
  return (
    plot.y + plot.height * (1 - (value - scale.min) / (scale.max - scale.min))
  );
}

export function valueX(pc: PaintContext, value: number): number {
  const { plot } = pc.layout;
  const scale = pc.model.scale;
  return plot.x + (plot.width * (value - scale.min)) / (scale.max - scale.min);
}

export function zeroY(pc: PaintContext): number {
  const scale = pc.model.scale;
  return valueY(pc, Math.min(Math.max(0, scale.min), scale.max));
}
