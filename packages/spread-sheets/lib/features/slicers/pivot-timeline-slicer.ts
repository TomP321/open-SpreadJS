import { PivotBoundSlicer } from './pivot-bound-slicer.ts';
import type { PivotTimelineData } from './pivot-timeline-data.ts';
import {
  renderTimelineView,
  paintTimeline,
  timelineHitTest,
} from './timeline-view.ts';
import type { TimelineView } from './timeline-view.ts';
import type { Worksheet } from '../../worksheet.ts';
import { bindPivotTimeline } from './pivot-timeline-binding.ts';
import type { JsonRecord } from '../../serialization.ts';
import { pivotTimelineCacheJson } from './pivot-timeline-cache.ts';
import {
  initTimelineExtent,
  selectTimelineRange,
  clearTimelineRange,
} from './pivot-timeline-selection.ts';
import type { SlicerStyle, TimelineStyle } from './styles.ts';
import type { WorkbookRenderer } from '../../rendering.ts';
import { timelineToJson, timelineFromListJson } from './pivot-timeline-json.ts';

import {
  TimelineLevel,
  initTimelineDefaults,
} from './pivot-timeline-defaults.ts';

/**
 * Filtro scorrevole per intervallo di date di un campo sorgente della pivot, con raggruppamenti per anno,
 * trimestre, mese e giorno. Crealo tramite la raccolta di slicer del foglio
 * specificando il tipo timeline per collegarne i dati.
 * @remarks Parziale: le impostazioni di stile delle regioni pivot e delle bande vengono memorizzate, ma non determinano
 * il rendering della timeline; per l'aspetto usa il metodo style della timeline.
 */
export class PivotTableTimelineSlicer extends PivotBoundSlicer {
  timelineData: PivotTimelineData | null = null;
  /** Selection bounds as timestamps; null = everything selected. */
  selectedFrom: number | null = null;
  selectedTo: number | null = null;
  /** Leftmost displayed bucket start (ms). */
  scrollTime = 0;
  /** Live DOM layer (null in tests / offscreen). */
  timelineView: TimelineView | null = null;

  constructor(name?: string) {
    super(name ?? 'pivotTimeline1');
    initTimelineDefaults(this);
  }

  /** Bind to a worksheet pivot date field; the collection calls this after creation. */
  _bindPivot(sheet: Worksheet, ptName: string, field: string): void {
    bindPivotTimeline(this, sheet, ptName, field);
  }

  /** Trial: the timeline cache stores only the field's date bounds. */
  _toCacheJSON(tabId: number): JsonRecord | null {
    return pivotTimelineCacheJson(this, tabId);
  }

  initExtent(): void {
    initTimelineExtent(this);
  }

  override nameInFormula(): string {
    return `NativeTimelineCache_${this.columnNameValue}`;
  }
  sourceName(): string {
    return this.columnNameValue;
  }
  protected fieldName(): string {
    return this.columnNameValue;
  }

  protected pushSelection(): void {
    this.timelineData?.select(this.selectedFrom, this.selectedTo);
  }

  protected resetSelection(): void {
    this.initExtent();
  }

  protected _refreshData(): void {
    this.timelineData?.refresh();
    this.initExtent();
  }

  /** Aggiorna gli estremi delle date, inizializza la selezione se non impostata e riapplica quella corrente. */
  override refresh(): void {
    this.timelineData?.refresh();
    this.initExtent();
    this.pushSelection();
    this._sheet?._view()?.schedule();
  }

  /** Legge o modifica la granularità dei raggruppamenti; i codici non supportati la lasciano invariata. */
  level(value?: number): unknown {
    if (value === undefined)
      return Number(this.customProps.level ?? TimelineLevel.months);
    const level = Number(value);
    if (
      level !== TimelineLevel.years &&
      level !== TimelineLevel.quarters &&
      level !== TimelineLevel.months &&
      level !== TimelineLevel.days
    )
      return this;
    this.customProps.level = level;
    this._changed('level');
    return this;
  }

  /** Legge o imposta la data più a sinistra tra quelle visualizzate; restituisce undefined finché non viene impostata esplicitamente. */
  scrollPosition(value?: Date): unknown {
    // The trial reports `undefined` until a scroll position has been set.
    if (value === undefined)
      return this._scrollSet === null ? undefined : new Date(this._scrollSet);
    const time = value instanceof Date ? value.getTime() : Number(value);
    if (Number.isFinite(time)) {
      this._scrollSet = time;
      this.scrollTime = time;
    }
    this._sheet?._view()?.schedule();
    return this;
  }

  private _scrollSet: number | null = null;

  showTimeLevel(value?: boolean): unknown {
    return this.toggle('showTimeLevel', value);
  }
  showSelectionLabel(value?: boolean): unknown {
    return this.toggle('showSelectionLabel', value);
  }
  showHorizontalScrollbar(value?: boolean): unknown {
    return this.toggle('showHorizontalScrollbar', value);
  }

  private toggle(key: string, value?: boolean): unknown {
    if (value === undefined) return this.customProps[key] !== false;
    this.customProps[key] = !!value;
    this._changed(key);
    return this;
  }

  private _changed(propertyName: string): void {
    this._sheet?._view()?.schedule();
    // The host hook is optional for structural worksheet implementations; retain the raw receiver.
    const sheet = this._sheet as unknown as {
      _emit?: (type: string, info: unknown) => void;
    };
    sheet._emit?.('SlicerChanged', {
      sheet: this._sheet,
      sheetName: this._sheet?.name(),
      slicer: this,
      propertyName,
    });
  }

  override style(
    value?: string | SlicerStyle | TimelineStyle,
    shouldCallback?: boolean,
  ): SlicerStyle | this {
    if (value === undefined) return this.resolvedStyle();
    if (typeof value === 'string') {
      this.styleObject = null;
      this.customProps.style = value;
    } else {
      const styleName = value.name();
      this.styleObject = value;
      if (typeof styleName === 'string' && styleName)
        this.customProps.style = styleName;
    }
    this._sheet?._view()?.schedule();
    if (shouldCallback !== false) this._changed('style');
    return this;
  }

  /** Paint/update the timeline DOM canvas (renderer hook entry). */
  override _renderSlicer(view: WorkbookRenderer): void {
    this.timelineView = renderTimelineView(
      this,
      view,
      this.timelineView ?? undefined,
    );
  }

  /** Offscreen paint for toImageSrc(). */
  override _paintInto(
    ctx: CanvasRenderingContext2D,
    zoom: number,
    dpr = 1,
  ): void {
    const width = Math.max(1, Number(this.width()));
    const height = Math.max(1, Number(this.height()));
    ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    paintTimeline(ctx, this.resolvedStyle(), this, {
      zoom,
      width,
      height,
      selected: false,
    });
  }

  /** Hit test for the compare harness: which block sits at the click offset. */
  _timelineHit(x: number, y: number): unknown {
    return timelineHitTest(this, x, y);
  }

  /** Apply a block click / range selection (ms bounds) and filter the pivots. */
  _selectRange(from: number, to: number): void {
    selectTimelineRange(this, from, to);
  }

  /** Header funnel / "All Periods": select every date again (removes the filter). */
  _clearAll(): void {
    clearTimelineRange(this);
  }

  /** @internal alias used by the view after a level switch. */
  _selectAllExtent(): void {
    this._clearAll();
  }

  /** The base list JSON is not applicable (hidden members); write the trial shape. */
  override toJSON(): JsonRecord {
    return timelineToJson(this);
  }

  override fromJSON(json: JsonRecord): void {
    this.fromListJson(json);
    if (json.level !== undefined) this.customProps.level = Number(json.level);
    for (const key of [
      'showTimeLevel',
      'showSelectionLabel',
      'showHorizontalScrollbar',
    ])
      if (json[key] !== undefined) this.customProps[key] = !!json[key];
    this.timelineData?.refresh();
  }

  /** Base JSON restore without the (hidden) item-list member reads. */
  private fromListJson(json: JsonRecord): void {
    timelineFromListJson(this, json);
  }
}
