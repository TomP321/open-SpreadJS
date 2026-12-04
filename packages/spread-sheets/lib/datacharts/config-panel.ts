import type { Workbook } from '../workbook.ts';
import type { DataChart } from './data-chart.ts';
import { ELEMENT_TAG } from './panel-captions.ts';
import { instances, resolveHost, ensureElementDefined } from './panel-host.ts';
import { buildChartPanel } from './panel-template.ts';
import { chartPanelTabLabel, chartPanelSection } from './panel-widgets.ts';

/**
 * DOM inspector for the active sheet's selected data chart (or first chart if
 * none is selected). Attaches to a workbook and builds controls inside the host.
 * @remarks Partial: chart type and title editing and property search are wired;
 * other inspector sections and data binding are placeholders. Refresh explicitly
 * after external selection/config changes. The type list uses the global GC enum.
 * @example
 * const panel = new DataCharts.DataChartConfigPanel(host, workbook);
 * panel.refresh();
 * // When the host is removed:
 * panel.destroy();
 */
export class DataChartConfigPanel {
    private root: HTMLElement | null = null;
    private host: HTMLElement | null;
    private workbook: Workbook | null = null;
    private unsubscribes: Array<() => void> = [];

    /** Requires a DOM and a host element or resolvable host id; throws otherwise. */
    constructor(host: HTMLElement | string, spread: Workbook) {
        if (typeof document === 'undefined') throw new Error('DataChartConfigPanel requires a DOM.');
        ensureElementDefined();
        this.host = resolveHost(host);
        if (!this.host) throw new Error('Invalid host element.');
        instances.set(this.host, this);
        this.attach(spread);
    }

    /** Rebuilds the inspector for a workbook, detaching the previous one first. */
    attach(spread: Workbook): void {
        if (this.workbook) this.detach();
        this.workbook = spread;
        this.build();
        this.refresh();
    }

    /** Removes inspector markup and subscriptions but retains the host registration. */
    detach(): void {
        this.unsubscribes.splice(0).forEach(fn => fn());
        this.root?.remove();
        this.root = null;
        this.workbook = null;
    }

    /** Detaches the inspector and removes the host lookup registration. */
    destroy(): void {
        this.detach();
        if (this.host) instances.delete(this.host);
    }

    /** The panel's host element (trial parity: findControl round-trips this). */
    element(): HTMLElement | null { return this.root; }

    private chart(): DataChart | null {
        const sheet = this.workbook?.getActiveSheet();
        if (!sheet) return null;
        return sheet.dataCharts.all().find(item => item.isSelected()) ?? sheet.dataCharts.all()[0] ?? null;
    }

    /** Copies the current chart type and title into the controls; does not change the chart. */
    refresh(): void {
        if (!this.root) return;
        const chart = this.chart();
        const typeSelect = this.root.querySelector<HTMLSelectElement>('select.opensheets-dc-type');
        const titleInput = this.root.querySelector<HTMLInputElement>('input.opensheets-dc-title');
        const config = chart?.getChartConfig();
        if (typeSelect && config?.plots?.[0]) typeSelect.value = String(config.plots[0].type);
        if (titleInput) titleInput.value = String(config?.config?.header?.title ?? '');
    }

    /** Looks up an inspector by host element or id; returns null when no instance is registered. */
    static findControl(host: HTMLElement | string): DataChartConfigPanel | null {
        const element = resolveHost(host);
        if (!element) return null;
        const direct = instances.get(element);
        if (direct) return direct;
        // The custom editor element has a panel back-reference not declared in HTMLElementTagNameMap.
        const editor = element.querySelector?.(ELEMENT_TAG) as { panel?: DataChartConfigPanel } | null;
        return editor?.panel ?? null;
    }

    // -------------------------------------------------------------- template

    private build(): void {
        buildChartPanel(this);
    }

    private tabLabel(doc: Document, text: string, active: boolean): HTMLElement {
        return chartPanelTabLabel(doc, text, active);
    }

    private section(doc: Document, name: string): HTMLElement {
        return chartPanelSection(doc, name);
    }
}
