import type { WorkbookRenderer } from '../rendering.ts';
import { paintDataChartSurface } from './paint.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';
import { ensureChartElement } from './chart-element.ts';

export function renderDataChart(receiver: DataChart, view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
    const state = datachartState(receiver);
    ensureChartElement(receiver, view);
    if (state._element!.parentElement !== layer) layer.append(state._element!);
    const x = Number(state.x()), y = Number(state.y());
    const width = Math.max(1, Number(state.width())), height = Math.max(1, Number(state.height()));
    Object.assign(state._element!.style, {
        display: state.isVisible() ? '' : 'none',
        left: `${view.headerWidth + (x - view.scrollX) * view.zoom}px`,
        top: `${view.headerHeight + (y - view.scrollY) * view.zoom}px`,
        width: `${width * view.zoom}px`,
        height: `${height * view.zoom}px`,
        zIndex: String(zIndex),
    });
    state._element!.classList.toggle('selected', !!state.isSelected());
    state._element!.classList.toggle('resizable', !!state.allowResize());
    state._element!.setAttribute('aria-label', String(state.alt() ?? state.name()));
    if (!state._canvas) return;
    const canvasWidth = Math.max(1, Math.round(width * view.zoom));
    const canvasHeight = Math.max(1, Math.round(height * view.zoom));
    const dpr = Math.min(2, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) || 1);
    if (state._canvas.width !== Math.round(canvasWidth * dpr) || state._canvas.height !== Math.round(canvasHeight * dpr)) {
        state._canvas.width = Math.round(canvasWidth * dpr);
        state._canvas.height = Math.round(canvasHeight * dpr);
    }
    const ctx = state._canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(canvasWidth / width, 0, 0, canvasHeight / height, 0, 0);
    paintDataChartSurface(receiver, ctx, width, height);
}
