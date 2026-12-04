import type { Workbook } from '../workbook.ts';
import type { DataChart } from './data-chart.ts';
import { ELEMENT_TAG } from './panel-captions.ts';
import { instances, resolveHost, ensureElementDefined } from './panel-host.ts';
import { buildChartPanel } from './panel-template.ts';
import { chartPanelTabLabel, chartPanelSection } from './panel-widgets.ts';

/**
 * DataChartConfigPanel: side panel for the selected data chart. The trial
 * renders a `<sjs-data-chart-config-editor>` custom element (tabs Inspector /
 * Data Binding, a chart-type row, a property search and collapsible property
 * groups). We reproduce the public structure with our own markup, styling and
 * icons; the functional bits (chart type, title, legend, palette) are wired
 * to the active sheet's selected data chart.
 */

export class DataChartConfigPanel {
    private root: HTMLElement | null = null;
    private host: HTMLElement | null;
    private workbook: Workbook | null = null;
    private unsubscribes: Array<() => void> = [];

    constructor(host: HTMLElement | string, spread: Workbook) {
        if (typeof document === 'undefined') throw new Error('DataChartConfigPanel requires a DOM.');
        ensureElementDefined();
        this.host = resolveHost(host);
        if (!this.host) throw new Error('Invalid host element.');
        instances.set(this.host, this);
        this.attach(spread);
    }

    attach(spread: Workbook): void {
        if (this.workbook) this.detach();
        this.workbook = spread;
        this.build();
        this.refresh();
    }

    detach(): void {
        this.unsubscribes.splice(0).forEach(fn => fn());
        this.root?.remove();
        this.root = null;
        this.workbook = null;
    }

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

    refresh(): void {
        if (!this.root) return;
        const chart = this.chart();
        const typeSelect = this.root.querySelector<HTMLSelectElement>('select.opensheets-dc-type');
        const titleInput = this.root.querySelector<HTMLInputElement>('input.opensheets-dc-title');
        const config = chart?.getChartConfig();
        if (typeSelect && config?.plots?.[0]) typeSelect.value = String(config.plots[0].type);
        if (titleInput) titleInput.value = String(config?.config?.header?.title ?? '');
    }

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
