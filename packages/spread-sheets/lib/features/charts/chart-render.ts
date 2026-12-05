import type { WorkbookRenderer } from '../../rendering.ts';
import { paintChart } from './paint.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function renderChart(receiver: Chart, view: WorkbookRenderer): void {
  const state = chartState(receiver);
  // Trial box offset (TASK 54 canvas probe `.probe/t54/probe-t54-canvas54.json`): the trial
  // renders every chart 1 px left/above the declared rect — for a chart added at (200,10)
  // the chart-area frame lines are data columns 199..618 and rows 9..288 (the declared rect
  // is 200..619 / 10..289). Anchor the floating element (canvas + selection handles) there;
  // paintChart compensates with a +1 translate so the chart CONTENT stays at the trial's
  // rect-relative positions (plot left 23.35, floor 202 rel. to the chart rect).
  if (state.element && state.element.style.left) {
    state.element.style.left = `${parseFloat(state.element.style.left) - view.zoom}px`;
    state.element.style.top = `${parseFloat(state.element.style.top) - view.zoom}px`;
  }
  if (!state._canvas) return;
  const width = Math.max(1, Math.round(Number(state.width()) * view.zoom));
  const height = Math.max(1, Math.round(Number(state.height()) * view.zoom));
  const dpr = Math.min(
    2,
    (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) || 1,
  );
  if (
    state._canvas.width !== Math.round(width * dpr) ||
    state._canvas.height !== Math.round(height * dpr)
  ) {
    state._canvas.width = Math.round(width * dpr);
    state._canvas.height = Math.round(height * dpr);
  }
  const ctx = state._canvas.getContext('2d');
  if (!ctx) return;
  const sheetWidth = Math.max(1, Number(state.width()));
  const sheetHeight = Math.max(1, Number(state.height()));
  ctx.setTransform(width / sheetWidth, 0, 0, height / sheetHeight, 0, 0);
  paintChart(receiver, ctx, sheetWidth, sheetHeight);
}
