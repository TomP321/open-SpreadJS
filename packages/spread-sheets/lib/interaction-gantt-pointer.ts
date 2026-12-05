import type { GanttChartApi, GanttHit } from './interaction-types.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionGanttPointerMethods = {
  // ---------------------------------------------------------------------------
  // Gantt chart-part pointer helpers (structural API so `interaction.ts` stays free
  // of a gantt import cycle).
  // ---------------------------------------------------------------------------
  ganttApi(): GanttChartApi | undefined {
    // The optional Gantt add-on installs this structural API; the hit hook identifies that implementation.
    const sheet:
      | (Partial<GanttChartApi> &
          NonNullable<InteractionState['view']['sheet']>)
      | undefined = this.view.sheet;
    return sheet && typeof sheet._ganttChartHit === 'function'
      ? (sheet as GanttChartApi)
      : undefined;
  },
  ganttChartHit(
    x: number,
    y: number,
  ): { api: GanttChartApi; hit: GanttHit } | undefined {
    const api = this.ganttApi();
    const hit = api?._ganttChartHit(x, y);
    return api && hit ? { api, hit } : undefined;
  },
  showGanttTip(hit: GanttHit, x: number, y: number, dragging = false): void {
    const api = this.ganttApi();
    if (!api) return;
    const lines = api._ganttTipLines(hit, x, y, dragging);
    if (!lines.length) {
      this.hideGanttTip();
      return;
    }
    if (!this.ganttTipEl) {
      const tip = document.createElement('div');
      tip.style.cssText =
        'position:absolute;z-index:30;background:#fff;border:1px solid #d0d0d0;' +
        'box-shadow:1px 2px 3px rgba(0,0,0,0.2);font:12.8px Calibri;color:#000;padding:3px 8px;' +
        'pointer-events:none;white-space:nowrap';
      this.view.root.appendChild(tip);
      this.ganttTipEl = tip;
    }
    this.ganttTipEl.replaceChildren(
      ...lines.map((line) => {
        const d = document.createElement('div');
        d.textContent = line;
        return d;
      }),
    );
    const rect = this.view.overlay.getBoundingClientRect();
    const rootRect = this.view.root.getBoundingClientRect();
    const w = this.ganttTipEl.offsetWidth;
    const h = this.ganttTipEl.offsetHeight;
    this.ganttTipEl.style.left = `${Math.max(2, Math.min(rect.left - rootRect.left + x + 12, rootRect.width - w - 4))}px`;
    this.ganttTipEl.style.top = `${Math.max(2, Math.min(rect.top - rootRect.top + y - h / 2, rootRect.height - h - 4))}px`;
  },
  hideGanttTip(): void {
    this.ganttTipEl?.remove();
    this.ganttTipEl = undefined;
  },
} satisfies ThisType<InteractionState>;
