import type { Worksheet } from '../worksheet.ts';
import { DataChart, resolveType } from './data-chart.ts';
import type { IDataChartConfig } from './types.ts';
import { bindDataChartAxisShift } from './manager-axis-shift.ts';
import { nextDataChartShapeId } from './manager-shape-id.ts';
import { restoreDataChartShapes } from './manager-json.ts';

/**
 * Raccolta di grafici basati su tabelle del foglio, in ordine di disegno. Usa questo
 * manager per creare e rimuovere i grafici, anziché costruire oggetti non collegati.
 * I grafici sono salvati nella sezione shapes del JSON del foglio, separati dai grafici ordinari.
 * @example
 * const chart = sheet.dataCharts.add('Sales', 0, 0, 300, 180, DataCharts.DataChartType.bar);
 * sheet.dataCharts.zIndex(chart.name(), 0);
 */
export class DataChartManager {
    private items: DataChart[] = [];
    private shiftBound = false;

    constructor(private sheet?: Worksheet) {}

    /** Row/column add/delete shifts the data-chart anchors (trial behaviour). */
    private ensureShiftBound(): void {
        bindDataChartAxisShift(this);
    }

    /**
     * Aggiunge un grafico usando coordinate e dimensioni in pixel del foglio. Ai nomi duplicati viene aggiunto un suffisso
     * (`name_1`, `name_2`, ...); per un nome vuoto viene usato `Chart N`.
     * I tipi di plot sconosciuti vengono sostituiti da column.
     */
    add(name: string, x: number, y: number, width: number, height: number, type: string): DataChart {
        const base = name ? String(name) : '';
        let finalName = base;
        if (base) {
            for (let i = 1; this.get(finalName); i++) finalName = `${base}_${i}`;
        }
        const chart = new DataChart(this.sheet, finalName, x, y, width, height, resolveType(type));
        chart._shapeId = this._nextShapeId();
        this.items.push(chart);
        chart._captureAnchors();
        this.ensureShiftBound();
        this.sheet?._view()?.schedule();
        return chart;
    }

    /** Restituisce una copia dell'elenco ordinato contenente le istanze effettive dei grafici. */
    all(): DataChart[] { return [...this.items]; }

    get(name: string): DataChart | undefined {
        return this.items.find(item => String(item.name()) === String(name));
    }

    /** Rimuove il grafico e il suo elemento DOM; un nome sconosciuto non produce effetti. */
    remove(name: string): void {
        const index = this.items.findIndex(item => String(item.name()) === String(name));
        if (index < 0) return;
        this.items[index]._dispose();
        this.items.splice(index, 1);
        this.sheet?._view()?.schedule();
    }

    clear(): void {
        for (const item of this.items) item._dispose();
        this.items = [];
        this.sheet?._view()?.schedule();
    }

    /** Getter returns the paint index (-1 for unknown names); setter re-orders. */
    zIndex(name: string, zIndex?: number): number | this {
        const item = this.get(name);
        if (!item) return -1;
        if (zIndex === undefined) return this.items.indexOf(item);
        this.items.splice(this.items.indexOf(item), 1);
        this.items.splice(Math.max(0, Math.min(this.items.length, Number(zIndex))), 0, item);
        this.sheet?._view()?.schedule();
        return this;
    }

    private _nextShapeId(): number {
        return nextDataChartShapeId(this);
    }

    /** @internal True when the sheet JSON must carry the shapes section for these. */
    _count(): number { return this.items.length; }

    /** @internal Shape entries appended to the sheet's `shapes` section. */
    _toShapesJSON(): Record<string, unknown>[] { return this.items.map(item => item.toJSON()); }

    /** @internal Restores data charts from shapeType-9 entries of the shapes section. */
    _fromShapesJSON(list: Record<string, unknown>[]): void {
        restoreDataChartShapes(this, list);
    }

    /** @internal Rebind helper used by tests/tools: refresh bound table data now. */
    _refreshAll(): void {
        for (const item of this.items) item._paintFingerprint = '';
        this.sheet?._view()?.schedule();
    }
}

export { isDataChartShapeJson } from './manager-json.ts';
export type { IDataChartConfig };
