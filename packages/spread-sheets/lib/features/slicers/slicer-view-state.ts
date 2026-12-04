import type { Slicer } from './slicer.ts';

export interface SliceUi {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

export const views = new WeakMap<Slicer, SliceUi>();
