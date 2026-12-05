import { FloatingObject } from '../features/floating-objects.ts';
import { ownMembers } from '../not-implemented.ts';
import type { Worksheet } from '../worksheet.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import type { IDataChartConfig } from './types.ts';
import { SHAPE_TYPE, clone, defaultChartConfig } from './chart-default-config.ts';
import type { AnchorSnapshot } from './chart-anchor-types.ts';
import { setDataChartConfig } from './chart-config-set.ts';
import { deriveChartAnchors } from './chart-anchor-derived.ts';
import { shiftChartAxis } from './chart-anchor-shift.ts';
import { restoreChartAnchors } from './chart-anchor-restore.ts';
import { writeDataChartJSON } from './chart-json-write.ts';
import { restoreDataChart, type DataChartShapeJson } from './chart-json-read.ts';
import { renderDataChart } from './chart-render.ts';
import { hoverDataChart } from './chart-tooltip.ts';

export { DEFAULT_PALETTE, SHAPE_TYPE, defaultChartConfig } from './chart-default-config.ts';
export { resolveType, resolveConfigType } from './chart-config-type.ts';

/**
 * Floating canvas chart backed by a named GC.Data table in the parent workbook.
 * Create it through the sheet's dataCharts manager, then supply plot encodings
 * describing which fields to group and aggregate. Unbound charts show sample data.
 * Geometry uses sheet pixels; cell anchors are derived from the current grid.
 * @remarks Rendering is partial: many configuration options are stored but not
 * painted, plots share a surface, and the header is captured on the first paint.
 * @example
 * const chart = sheet.dataCharts.add('Sales', 20, 40, 300, 200, DataCharts.DataChartType.column);
 * chart.setChartConfig({ tableName: 'sales', plots: [
 *   { type: DataCharts.DataChartType.column, encodings: { values: [{ field: 'amount' }] } }
 * ] });
 */
export class DataChart extends FloatingObject {
    override typeName = String(SHAPE_TYPE);
    private _config: IDataChartConfig;
    /** @internal Paint cache (table revision + config hash). */
    _paintFingerprint = '';
    /** @internal Paint model (owned by paint.ts). */
    _paintModel: unknown = undefined;
    private _canvas?: HTMLCanvasElement;
    /** @internal serialised `cNvPr.id`. */
    _shapeId = 2;
    /** @internal Hover hit regions recorded by the painter (surface coords). */
    _hits: Array<{ x: number; y: number; width: number; height: number; title: string; lines: string[]; color: string }> = [];
    /**
     * @internal Header painted on the canvas. Trial (measured on the
     * header-title crop): the header is captured when the chart FIRST paints
     * (from the add()-stamped defaults or the config set before the first
     * render); a later `setChartConfig({config:{header:...}})` updates
     * getChartConfig but never paints a header. `null` = captured, no header.
     */
    _paintedHeader?: { title?: string; padding?: { top?: number; bottom?: number; left?: number; right?: number }; textStyle?: { fontSize?: number; fontFamily?: string; fontWeight?: string; fontStyle?: string; color?: string } } | null;
    private _tooltip?: HTMLElement;
    private _element?: HTMLElement;

    constructor(sheet?: Worksheet, name?: string, x = 0, y = 0, width = 200, height = 160, type?: unknown) {
        // Trial rules: empty name falls back to `Chart N`, missing size is 200x160.
        const safeName = name ? String(name) : `Chart ${1 + (sheet?.dataCharts.all().filter(item => String(item.name()).startsWith('Chart ')).length ?? 0)}`;
        super(safeName, Number.isFinite(Number(x)) ? Number(x) : 0, Number.isFinite(Number(y)) ? Number(y) : 0,
            Number.isFinite(Number(width)) ? Number(width) : 200, Number.isFinite(Number(height)) ? Number(height) : 160);
        this._sheet = sheet;
        Object.assign(this.props, { canPrint: true, alt: '', allowRotate: false, showHandle: true });
        this._config = defaultChartConfig(type);
        if (typeof document !== 'undefined') {
            this._canvas = document.createElement('canvas');
            this._canvas.style.cssText = 'width:100%;height:100%;display:block';
            this.content(this._canvas);
        }
    }

    // ------------------------------------------------------------------ config

    /** Like the trial, unset answers true (the flag is only ever opted out). */
    canPrint(value?: boolean): boolean | this {
        if (value === undefined) return this.props.canPrint !== false;
        this.props.canPrint = !!value;
        return this;
    }

    /** Hiding a selected chart also clears its selection. */
    override isVisible(value?: boolean): boolean | DataChart {
        if (value === undefined) return this.props.isVisible !== false;
        // Trial: hiding a data chart also drops its selection.
        if (!value && this.props.isSelected) this.isSelected(false);
        this.property('isVisible', value);
        return this;
    }

    /** Returns a JSON-cloned snapshot; editing it has no effect until setChartConfig is called. */
    getChartConfig(): IDataChartConfig {
        return clone(this._config);
    }

    /**
     * Replaces configuration rather than merging it, normalizes plot types and schedules repaint.
     * @param config Must contain a plots array; an omitted config section becomes empty.
     * @param inferMissingEncodings Adds a VALUE_NAMES color field to plots with values but no color.
     * @throws TypeError if plots is not an array.
     * @remarks A header changed after the first paint is stored but not redrawn.
     */
    setChartConfig(config: IDataChartConfig, inferMissingEncodings = false): void {
        setDataChartConfig(this, config, inferMissingEncodings);
    }

    /** @internal The live config object (no clone) for the painter. */
    _liveConfig(): IDataChartConfig {
        return this._config;
    }

    private _changed(): void {
        this._sheet?._view()?.schedule();
    }

    // ---------------------------------------------------------------- geometry

    private _rows() { return this._sheet?._rowLayout(); }
    private _cols() { return this._sheet?._columnLayout(); }

    /** Anchor indices/offsets derived from the stored pixel geometry. */
    private _derived(): AnchorSnapshot {
        return deriveChartAnchors(this);
    }

    private _setPixel(key: 'x' | 'y' | 'width' | 'height', value: number): this {
        const clamped = Math.max(key === 'width' || key === 'height' ? 1 : 0, Number(value));
        this.props[key] = clamped;
        this._changed();
        return this;
    }

    /**
     * Shift the anchor indices after rows/columns are added or removed (trial:
     * the data chart follows the grid; `dynamicMove` does not disable this).
     * @internal
     */
    _shiftAxis(axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
        shiftChartAxis(this, axis, index, amount, remove);
    }
    // ----------------------------------------------------------- anchors API

    private _anchorGet(part: keyof AnchorSnapshot): number { return this._derived()[part]; }

    /** Zero-based top anchor; setting it moves the chart while preserving height. */
    override startRow(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('row');
        const rows = this._rows();
        const a = this._derived();
        return this._setPixel('y', (rows?.prefixSum(Number(value)) ?? Number(value) * 20) + a.dy);
    }
    /** Zero-based left anchor; setting it moves the chart while preserving width. */
    override startColumn(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('col');
        const cols = this._cols();
        const a = this._derived();
        return this._setPixel('x', (cols?.prefixSum(Number(value)) ?? Number(value) * 62) + a.dx);
    }
    /** Pixel offset below the top anchor row; setting it moves the chart. */
    override startRowOffset(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('dy');
        const rows = this._rows();
        const a = this._derived();
        return this._setPixel('y', (rows?.prefixSum(a.row) ?? a.row * 20) + Number(value));
    }
    /** Pixel offset right of the left anchor column; setting it moves the chart. */
    override startColumnOffset(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('dx');
        const cols = this._cols();
        const a = this._derived();
        return this._setPixel('x', (cols?.prefixSum(a.col) ?? a.col * 62) + Number(value));
    }
    /** Zero-based bottom anchor; setting it resizes without moving the top edge. */
    override endRow(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('endRow');
        const rows = this._rows();
        const a = this._derived();
        const bottom = (rows?.prefixSum(Number(value)) ?? Number(value) * 20) + a.endDy;
        return this._setPixel('height', bottom - Number(this.props.y));
    }
    /** Zero-based right anchor; setting it resizes without moving the left edge. */
    override endColumn(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('endCol');
        const cols = this._cols();
        const a = this._derived();
        const right = (cols?.prefixSum(Number(value)) ?? Number(value) * 62) + a.endDx;
        return this._setPixel('width', right - Number(this.props.x));
    }
    /** Pixel offset below the bottom anchor row; setting it resizes the height. */
    override endRowOffset(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('endDy');
        const rows = this._rows();
        const a = this._derived();
        const bottom = (rows?.prefixSum(a.endRow) ?? a.endRow * 20) + Number(value);
        return this._setPixel('height', bottom - Number(this.props.y));
    }
    /** Pixel offset right of the right anchor column; setting it resizes the width. */
    override endColumnOffset(value?: number): number | DataChart {
        if (value === undefined) return this._anchorGet('endDx');
        const cols = this._cols();
        const a = this._derived();
        const right = (cols?.prefixSum(a.endCol) ?? a.endCol * 62) + Number(value);
        return this._setPixel('width', right - Number(this.props.x));
    }

    /** @internal Derived anchors for serialisation. */
    override _anchors(): AnchorSnapshot { return this._derived(); }
    /** @internal Anchors follow the geometry: nothing to capture. */
    override _captureAnchors(): void { /* geometry is the source of truth */ }
    /** @internal Restore geometry from a serialised anchor pair. */
    override _setAnchors(value: AnchorSnapshot): void {
        restoreChartAnchors(this, value);
    }

    // ---------------------------------------------------------- serialisation

    /** Returns the shapeType-9 payload stored in the worksheet shapes section. */
    override toJSON(): Record<string, unknown> {
        return writeDataChartJSON(this);
    }

    /** Restores a data chart from its `shapes`-section entry (trial JSON). */
    static fromShape(sheet: Worksheet, json: Record<string, unknown>): DataChart {
        // Shape payloads are read permissively; the JSON contract is not validated on restore.
        const shapeData = (json.shapeData ?? {}) as DataChartShapeJson;
        const frame = shapeData.graphicFrame ?? {};
        const off = frame.xfrm?.off ?? {};
        const ext = frame.xfrm?.ext ?? {};
        // Preserve imported chart configuration verbatim, including missing plots.
        const chartConfig = (frame.graphic?.graphicData?.dataChart?.chartConfig ?? {}) as IDataChartConfig;
        const chart = new DataChart(sheet, String(json.name ?? 'DataChart1'),
            Number(off.x ?? 0), Number(off.y ?? 0), Number(ext.cx ?? 200), Number(ext.cy ?? 160),
            chartConfig.plots?.[0]?.type);
        return restoreDataChart(chart, json, shapeData, frame, chartConfig);
    }

    // -------------------------------------------------------------- painting

    /** Static-position rendering: x/y/width/height are used as-is. */
    override _render(view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
        renderDataChart(this, view, layer, zIndex);
    }

    /** Trial-style hover tooltip: white box, light grey border, #555 text. */
    private _hover(event: PointerEvent, view: WorkbookRenderer): void {
        hoverDataChart(this, event, view);
    }

    private _ensureTooltip(element: HTMLElement): HTMLElement {
        if (!this._tooltip) {
            const tip = document.createElement('div');
            tip.className = 'opensheets-datachart-tooltip';
            tip.style.cssText = 'display:none;position:absolute;z-index:3;pointer-events:none;background:#ffffff;border:1px solid #E0E0E0;color:#555;font:12px Calibri,"Segoe UI",Arial,sans-serif;padding:4px 8px;box-shadow:0 1px 3px rgba(0,0,0,0.15);white-space:nowrap';
            element.append(tip);
            this._tooltip = tip;
        }
        return this._tooltip;
    }

    private _hideTooltip(): void {
        if (this._tooltip) this._tooltip.style.display = 'none';
    }

    override _dispose(): void {
        this._element?.remove();
        this._element = undefined;
    }
}
// TASK 102: the official contract declares these shared members on `DataChart` itself; install
// them as own members of the class prototype so the declared surface is real on `DataChart`.
ownMembers(DataChart, 'allowMove', 'allowResize', 'alt', 'dynamicMove', 'dynamicSize', 'height',
  'isLocked', 'isSelected', 'name', 'width', 'x', 'y');
