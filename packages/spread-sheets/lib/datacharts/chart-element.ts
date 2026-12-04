import type { WorkbookRenderer } from '../rendering.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function ensureChartElement(receiver: DataChart, view: WorkbookRenderer): void {
    const state = datachartState(receiver);
    if (!state._element) {
        const element = document.createElement('div');
        element.className = 'opensheets-floating-object';
        element.tabIndex = 0;
        const content = document.createElement('div');
        content.className = 'opensheets-floating-content';
        if (state._canvas) content.append(state._canvas);
        element.append(content);
        for (const dir of ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']) {
            const handle = document.createElement('div');
            handle.className = `opensheets-floating-handle handle-${dir}`;
            handle.dataset.direction = dir;
            element.append(handle);
        }
        element.addEventListener('pointerdown', event => {
            if (event.button === 2) {
                // Chart and DataChart have distinct static types but share selection identity at runtime.
                if (!event.ctrlKey) for (const item of [...view.sheet!.charts.all(), ...(view.sheet!.dataCharts?.all() ?? [])]) if ((item as unknown) !== state) item.isSelected(false);
                state.isSelected(true);
                return;
            }
            if (event.button !== 0) return;
            event.stopPropagation();
            element.focus({ preventScroll: true });
            element.setPointerCapture(event.pointerId);
            // Compare the selected object by identity across the two distinct chart classes.
            if (!event.ctrlKey) for (const item of [...view.sheet!.charts.all(), ...(view.sheet!.dataCharts?.all() ?? [])]) if ((item as unknown) !== state) item.isSelected(false);
            state.isSelected(true);
            // The event originates from the chart element or its HTML resize handles.
            const dir = (event.target as HTMLElement).dataset.direction;
            const start = { x: event.clientX, y: event.clientY, left: Number(state.x()), top: Number(state.y()), width: Number(state.width()), height: Number(state.height()) };
            const move = (e: PointerEvent) => {
                const dx = (e.clientX - start.x) / view.zoom, dy = (e.clientY - start.y) / view.zoom;
                if (dir && state.allowResize()) {
                    if (dir.includes('e')) state.width(Math.max(1, start.width + dx));
                    if (dir.includes('s')) state.height(Math.max(1, start.height + dy));
                    if (dir.includes('w')) { state.x(Math.max(0, start.left + dx)); state.width(Math.max(1, start.width - dx)); }
                    if (dir.includes('n')) { state.y(Math.max(0, start.top + dy)); state.height(Math.max(1, start.height - dy)); }
                }
                else if (state.allowMove()) { state.x(Math.max(0, start.left + dx)); state.y(Math.max(0, start.top + dy)); }
            };
            const up = () => {
                element.removeEventListener('pointermove', move);
                element.removeEventListener('pointerup', up);
            };
            element.addEventListener('pointermove', move);
            element.addEventListener('pointerup', up);
        });
        element.addEventListener('pointermove', event => state._hover(event, view));
        element.addEventListener('pointerleave', () => state._hideTooltip());
        element.addEventListener('keydown', e => {
            if (e.key === 'Escape') { state.isSelected(false); view.root.focus(); }
            if (e.key === 'Delete') state._sheet?.dataCharts?.remove(String(state.name()));
        });
        state._element = element;
    }
}
