import type { Workbook } from '../workbook.ts';
import type { DataChart } from './data-chart.ts';
import { ELEMENT_TAG } from './panel-captions.ts';
import { instances, resolveHost, ensureElementDefined } from './panel-host.ts';
import { buildChartPanel } from './panel-template.ts';
import { chartPanelTabLabel, chartPanelSection } from './panel-widgets.ts';

/**
 * Inspector DOM per il grafico dati selezionato sul foglio attivo (o il primo grafico
 * se nessuno è selezionato). Si collega al workbook e crea i controlli nell'elemento host.
 * @remarks Parziale: la modifica di tipo e titolo del grafico e la ricerca delle proprietà sono attive;
 * le altre sezioni dell'inspector e il binding dei dati sono segnaposto. Richiama refresh
 * dopo modifiche esterne a selezione o configurazione. L'elenco dei tipi usa l'enum globale GC.
 * @example
 * const panel = new DataCharts.DataChartConfigPanel(host, workbook);
 * panel.refresh();
 * // Quando rimuovi l'host:
 * panel.destroy();
 */
export class DataChartConfigPanel {
    private root: HTMLElement | null = null;
    private host: HTMLElement | null;
    private workbook: Workbook | null = null;
    private unsubscribes: Array<() => void> = [];

    /** Richiede il DOM e un elemento host o il suo id risolvibile; altrimenti lancia un errore. */
    constructor(host: HTMLElement | string, spread: Workbook) {
        if (typeof document === 'undefined') throw new Error('DataChartConfigPanel requires a DOM.');
        ensureElementDefined();
        this.host = resolveHost(host);
        if (!this.host) throw new Error('Invalid host element.');
        instances.set(this.host, this);
        this.attach(spread);
    }

    /** Ricrea l'inspector per un workbook, scollegando prima quello precedente. */
    attach(spread: Workbook): void {
        if (this.workbook) this.detach();
        this.workbook = spread;
        this.build();
        this.refresh();
    }

    /** Rimuove markup e sottoscrizioni dell'inspector, ma conserva la registrazione dell'host. */
    detach(): void {
        this.unsubscribes.splice(0).forEach(fn => fn());
        this.root?.remove();
        this.root = null;
        this.workbook = null;
    }

    /** Scollega l'inspector e rimuove la registrazione usata per cercarlo tramite l'host. */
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

    /** Copia tipo e titolo del grafico corrente nei controlli, senza modificare il grafico. */
    refresh(): void {
        if (!this.root) return;
        const chart = this.chart();
        const typeSelect = this.root.querySelector<HTMLSelectElement>('select.sheetsmith-dc-type');
        const titleInput = this.root.querySelector<HTMLInputElement>('input.sheetsmith-dc-title');
        const config = chart?.getChartConfig();
        if (typeSelect && config?.plots?.[0]) typeSelect.value = String(config.plots[0].type);
        if (titleInput) titleInput.value = String(config?.config?.header?.title ?? '');
    }

    /** Cerca l'inspector tramite elemento host o id; restituisce null se non è registrata alcuna istanza. */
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
