import type { WorkbookRenderer } from '../rendering.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function hoverDataChart(receiver: DataChart, event: PointerEvent, view: WorkbookRenderer): void {
    const state = datachartState(receiver);
    const element = state._element;
    if (!element) return;
    // The pointer listener is attached to the chart HTML element and resize handles.
    if ((event.target as HTMLElement).dataset.direction) return state._hideTooltip();
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / view.zoom;
    const y = (event.clientY - rect.top) / view.zoom;
    const hit = state._hits.find(h => x >= h.x && x <= h.x + h.width && y >= h.y && y <= h.y + h.height);
    if (!hit) return state._hideTooltip();
    const tip = state._ensureTooltip(element);
    tip.textContent = '';
    const title = document.createElement('div');
    title.textContent = hit.title;
    title.style.cssText = 'font-weight:bold';
    tip.append(title);
    for (const line of hit.lines) {
        const row = document.createElement('div');
        const swatch = document.createElement('span');
        swatch.style.cssText = `display:inline-block;width:8px;height:8px;margin-right:6px;background:${hit.color}`;
        row.append(swatch, document.createTextNode(line));
        tip.append(row);
    }
    tip.style.display = 'block';
    tip.style.left = `${Math.min(Number(state.width()) - 8, x + 12)}px`;
    tip.style.top = `${Math.max(0, y - 12)}px`;
}
