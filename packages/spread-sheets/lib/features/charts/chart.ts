import { FloatingObject } from '../floating-objects.ts';
import { instanceProperties, ownMembers } from '../../not-implemented.ts';
import type { Worksheet } from '../../worksheet.ts';
import type { WorkbookRenderer } from '../../rendering.ts';
import type { JsonRecord } from './types.ts';
import { buildSeries, refsFor, autoOrientation } from './chart-space.ts';
import {
  getAxes,
  getLegend,
  getTitle,
  setAxes,
  setLegend,
  setTitle,
} from './accessors.ts';
import { refreshPlotAreaSpPr } from './dlabels.ts';
import { resolveRefText } from './data.ts';
import { SeriesCollection, seriesGetter } from './series.ts';
import { paintChart } from './paint.ts';
import { unionRange } from './chart-range.ts';
import { rebuildChartSpace } from './chart-rebuild.ts';
import { normalizedChartRange } from './chart-normalized-range.ts';
import { chartTypeValue } from './chart-type-setter.ts';
import { applyGalleryComboStyle } from './chart-gallery-combo.ts';
import { chartDataRange } from './chart-data-range.ts';
import { switchChartOrientation } from './chart-orientation.ts';
import { armChartLayoutStamp } from './chart-layout-stamp.ts';
import { chartAreaStyle } from './chart-area-style.ts';
import { chartPlotStyle } from './chart-plot-style.ts';
import { chartDataLabelStyle } from './chart-data-label-style.ts';
import { chartToJSON } from './chart-json-write.ts';
import { ChartType } from './chart-type-enum.ts';
import { restoreChart } from './chart-json-read.ts';
import { renderChart } from './chart-render.ts';

/**
 * Grafico flottante basato sui riferimenti A1 del foglio e su un modello
 * chart-space serializzabile. I setter di stile e dati aggiornano il modello e pianificano
 * il disegno su canvas se collegato a una vista. La geometria usa i pixel del foglio.
 * @example
 * const chart = sheet.charts.add('Sales', GC.Spread.Sheets.Charts.ChartType.columnClustered, 20, 40, 300, 200, 'A1:B5');
 * chart.title({ text: 'Sales' });
 */
export class Chart extends FloatingObject {
  override typeName = '2';
  /** Canonical chartSpace model (trial-compatible). */
  _space!: JsonRecord;
  _loaded = false;
  _manualSeries = false;
  /** Set after series add/set/remove: mirrors the trial's broken internal cache. */
  _rangeBroken = false;
  _typeBroken = false;
  /** Set once `ignoreHidden()` ran (series getters mirror its negation). */
  _ignoreHidden?: boolean;

  private _dataFingerprint = '';
  /** @internal serialised shape id (`cNvPr.id`). */
  _shapeId = 2;
  _useAnimation = false;
  private _series?: SeriesCollection;
  private _canvas?: HTMLCanvasElement;
  private _hoverStyle?: JsonRecord;
  private _formatOvers?: JsonRecord;

  /** Crea un grafico, per default a colonne raggruppate di 300×200 pixel; l’orientamento dei dati di origine viene dedotto se non specificato. */
  constructor(
    sheet?: Worksheet,
    name?: string,
    chartType?: number,
    x = 0,
    y = 0,
    width = 300,
    height = 200,
    dataRange?: string,
    dataOrientation?: number,
    colorScheme?: unknown,
  ) {
    super(String(name ?? 'Chart'), x, y, width, height);
    this._sheet = sheet;
    Object.assign(this.props, {
      chartType: Number(chartType ?? ChartType.columnClustered),
      // No explicit orientation: take the one the trial would pick for this range shape.
      dataOrientation: Number(
        dataOrientation ?? autoOrientation(String(dataRange ?? ''), sheet),
      ),
      explicitOrientation: dataOrientation !== undefined,
      dataRange: String(dataRange ?? ''),
      canPrint: true,
      alt: '',
    });
    // The public input accepts a raw color scheme tuple without runtime validation.
    this._rebuildSpace(colorScheme as [number, string[]] | undefined);
    // The trial runs a deferred initial layout pass a moment after creation;
    // that pass stamps plotArea.spPr.ln (visible from the next snapshot on).
    // TASK 75 r5: a DataChart's pass already happened on the NEXT tick — the Designer sweep
    // sees `plotAreaRegion.plotSurface.spPr.ln` ~250 ms after the gallery insert, while the
    // TASK 39 synchronous `chart.toJSON()` measurement does not, so the two trial answers are
    // reconciled by a per-family deferral instead of a different model.
    if (typeof setTimeout === 'function') this._armLayoutStamp();
    if (typeof document !== 'undefined') {
      this._canvas = document.createElement('canvas');
      this._canvas.style.cssText = 'width:100%;height:100%;display:block';
      this.content(this._canvas);
    }
  }

  private _rebuildSpace(colorScheme?: [number, string[]]): void {
    rebuildChartSpace(this, colorScheme);
  }

  private _normalizedDataRange(): string {
    return normalizedChartRange(this);
  }

  // ------------------------------------------------------------------ data

  /** Legge o modifica la famiglia del grafico. Una modifica ricostruisce il modello; combo (0) è rifiutato, ma le modifiche alle serie possono far restituire 0 al getter. */
  chartType(value?: number): number | this {
    return chartTypeValue(this, value);
  }

  /**
   * @internal Materialises the series styles the trial's chart-gallery COMBO presets carry
   * (TASK 75 r5 probes `.probe/t75r5/p2.json` for the three presets and `p3.json` proving the
   * public `series().add()` path does NOT do this): every series gets its accent fill, bar
   * series an explicit zero-width black line plus the `extLst` dataObject (white fill, no
   * line), area series only that line, line series keep their `ln {w:2}`; the chart's blank
   * policy becomes `dispBlanksAs: 1`.
   */
  _applyGalleryComboStyle(): void {
    applyGalleryComboStyle(this);
  }

  /** Legge l’intervallo A1 normalizzato o ricostruisce i riferimenti delle serie da un nuovo intervallo. Il getter può lanciare dopo modifiche manuali alle serie; usa series().all() per ispezionare i riferimenti effettivi. */
  dataRange(value?: string): string | this {
    return chartDataRange(this, value);
  }

  /** Scambia righe e colonne e ricostruisce i riferimenti delle serie; restituisce false dopo modifiche manuali alle serie. */
  switchDataOrientation(): boolean {
    return switchChartOrientation(this);
  }

  /** Restituisce il gestore delle serie attivo per il grafico; usa i suoi metodi per modificare singole serie. */
  series(): SeriesCollection {
    return (this._series ??= new SeriesCollection(this));
  }

  /** @internal */ _markSeriesManual(): void {
    this._manualSeries = true;
  }
  /** @internal Mirrors the trial: after series ops some getters misreport. */
  _markSeriesOp(kind: 'add' | 'add-new-group' | 'set' | 'remove'): void {
    this._rangeBroken = true;
    if (kind !== 'add') this._typeBroken = true;
  }
  /** @internal */ _changed(): void {
    if (this._lnReady) refreshPlotAreaSpPr(this._space);
    this._sheet?._view()?.schedule();
  }
  /** @internal The trial's deferred layout pass: stamps `plotArea.spPr.ln` once and repaints. */
  private _armLayoutStamp(): void {
    armChartLayoutStamp(this);
  }

  /**
   * Trial (TASK 75 r3 probe + TASK 144 battery, 33 chart keys): selecting a chart schedules the
   * layout pass that stamps `plotArea.spPr.ln = {noFill:true}` (permanent — deselecting keeps
   * it), but the stamp lands with the NEXT layout cycle, never synchronously: the battery
   * snapshots the live, selected chart 300 ms after the gallery insert and the trial record
   * still has no `ln` (only the ~2 s deferred pass leaves it absent/present on time).
   */
  override isSelected(value?: boolean): unknown {
    const result = super.isSelected(value);
    if (
      value === true &&
      !this._lnReady &&
      !this._lnTimer &&
      typeof setTimeout === 'function'
    )
      this._armLayoutStamp();
    return result;
  }

  private _lnReady = false;
  private _lnTimer?: ReturnType<typeof setTimeout>;

  /** @internal Cancels the deferred layout stamp when the chart is removed. */
  override _dispose(): void {
    if (this._lnTimer !== undefined && typeof clearTimeout === 'function')
      clearTimeout(this._lnTimer);
    this._lnTimer = undefined;
    super._dispose();
  }

  /** @internal */ _buildSeries(
    chartType: number,
    refs: { name: string; category: string; value: string }[],
    startIdx: number,
    withStyle = true,
  ): JsonRecord[] {
    return buildSeries(chartType, refs, startIdx, withStyle);
  }
  /** @internal */ _seriesView(group: JsonRecord, ser: JsonRecord): JsonRecord {
    const rect = unionRange([
      (ser.val?.numRef ?? ser.val?.strRef ?? ser.yVal?.numRef ?? {}).f ??
        ser.formulaObj?.numDim ??
        ser.formulaObj?.strDim,
    ]);
    return seriesGetter(
      this,
      group,
      ser,
      rect ? rect.rowCount * rect.colCount : 0,
    );
  }

  /** Legge o imposta una tupla [rule, colorTokens]; il setter copia la lista dei colori. */
  colorScheme(value?: unknown): unknown {
    if (value === undefined) return this._space.colorScheme;
    // The public setter accepts the raw tuple; keep its existing indexing and fallback semantics.
    const scheme = value as [number, string[]];
    this._space.colorScheme = [
      Number(scheme?.[0]) || 0,
      [...(scheme?.[1] ?? [])],
    ];
    this._changed();
    return this;
  }

  // ------------------------------------------------------------- style getters

  /** Legge testo e stile del titolo o aggiorna i campi di testo formattato supportati; il grassetto e altre opzioni di testo non sono completamente implementati. */
  title(value?: JsonRecord): JsonRecord | this {
    if (value === undefined)
      return getTitle(this._space, this._loaded, (ref) =>
        this._sheet ? resolveRefText(this._sheet, ref) : '',
      );
    setTitle(this._space, value);
    this._changed();
    return this;
  }

  /** Legge o aggiorna posizione e visibilità della legenda. Il getter lancia un errore per i grafici della famiglia azionaria. */
  legend(value?: JsonRecord): JsonRecord | this {
    if (value === undefined) {
      // Trial quirk (black-box): the stock family's legend getter dies inside
      // an internal JSON round-trip (`undefined is not valid JSON`).
      if (
        (this._space.chart?.plotArea?.chartGroups ?? []).some(
          (g: JsonRecord) => Number(g.chartType) === 0,
        )
      )
        throw new Error('"undefined" is not valid JSON');
      return getLegend(this._space, this._loaded);
    }
    setLegend(this._space, value);
    this._changed();
    return this;
  }

  /** Legge o aggiorna gli assi. Ogni chiamata del setter cancella le precedenti personalizzazioni della scala numerica, quindi passa limiti e unità insieme; non tutti gli stili degli assi vengono disegnati. */
  axes(value?: JsonRecord): JsonRecord | this {
    if (value === undefined) {
      const out = getAxes(this._space, this._loaded);
      // The trial's getter reports the value axis of every 100%-stacked chart
      // with the `0%` number format even though the JSON keeps `General`.
      if (
        [14, 20, 25, 28, 38].includes(Number(this.props.chartType)) &&
        out?.primaryValue
      )
        out.primaryValue.format = '0%';
      return out;
    }
    setAxes(this._space, value);
    this._changed();
    return this;
  }

  /** Legge o imposta lo stile esterno del grafico; il setter gestisce sfondo e bordo, ma non tutti i campi di font e trasparenza restituiti. */
  chartArea(value?: JsonRecord): JsonRecord | this {
    return chartAreaStyle(this, value);
  }

  /** Legge o imposta sfondo, bordo e metadati del layout frazionario dell’area del grafico; il renderer non applica tutte le opzioni di layout. */
  plotArea(value?: JsonRecord): JsonRecord | this {
    return chartPlotStyle(this, value);
  }

  /** Legge o combina le impostazioni delle etichette a livello di grafico. I flag false non annullano quelli true già presenti; usa il setter della singola serie per annullarli. */
  dataLabels(value?: JsonRecord): JsonRecord | this {
    return chartDataLabelStyle(this, value);
  }

  /** Combina i metadati di stile al passaggio del puntatore. @remarks Non implementato dal renderer. */
  hoverStyle(value?: JsonRecord): JsonRecord | this {
    if (value === undefined) return this._hoverStyle ?? {};
    this._hoverStyle = { ...(this._hoverStyle ?? {}), ...value };
    this._changed();
    return this;
  }

  /** Sostituisce i metadati delle personalizzazioni di formato. @remarks Non implementato dal renderer. */
  formatOvers(value?: JsonRecord): JsonRecord | this {
    if (value === undefined) return this._formatOvers ?? {};
    this._formatOvers = { ...value };
    this._changed();
    return this;
  }

  /** Legge o scrive il flag che limita il grafico ai dati visibili. @remarks Il lettore dei dati attuale legge comunque le celle di origine nascoste. */
  ignoreHidden(value?: boolean): boolean | this {
    if (value === undefined) return this._space.chart.plotVisOnly !== false;
    this._ignoreHidden = !!value;
    this._space.chart.plotVisOnly = !!value;
    this._changed();
    return this;
  }

  /** Imposta la gestione dei valori numerici mancanti; zero converte i campioni mancanti o non numerici in 0, le altre modalità li lasciano null. */
  displayBlanksAs(value?: number): number | this {
    if (value === undefined) return Number(this._space.chart.dispBlanksAs ?? 1);
    this._space.chart.dispBlanksAs = Number(value);
    this._changed();
    return this;
  }

  /** Memorizza nel JSON del grafico la preferenza di trattare NA come vuoto. @remarks Non è implementato un rendering specifico per NA. */
  displayNaAsBlank(value?: boolean): boolean | this {
    if (value === undefined) return !!this._space.chart.dispNaAsBlank;
    this._space.chart.dispNaAsBlank = !!value;
    if (value) {
      this._space.chart.extLst = {
        ext: [
          {
            uri: '{56B9EC1D-385E-4148-901F-78D8002777C0}',
            dataObject: { extDataType: 2, dispNaAsBlank: '1' },
          },
        ],
      };
    } else if (this._space.chart.extLst) delete this._space.chart.extLst;
    this._changed();
    return this;
  }

  /** Memorizza la preferenza di animazione nel JSON del grafico. @remarks Non implementato: le transizioni animate non sono disponibili. */
  useAnimation(value?: boolean): boolean | this {
    if (value === undefined) return !!this._useAnimation;
    this._useAnimation = !!value;
    this._changed();
    return this;
  }

  /** @remarks Non implementato: restituisce sempre una stringa vuota. */
  getFormula(path: string): string {
    void path;
    return '';
  }
  /** @remarks Non implementato: non modifica il grafico. */
  setFormula(path: string, formula: string): void {
    void path;
    void formula;
  }

  /** Legge o memorizza il flag di ammissibilità alla stampa dell’oggetto flottante. */
  canPrint(value?: boolean): boolean | this {
    if (value === undefined) return this.props.canPrint !== false;
    this.props.canPrint = !!value;
    return this;
  }

  /** Legge o memorizza i metadati del testo alternativo del grafico. */
  alt(value?: string): string | this {
    if (value === undefined) return String(this.props.alt ?? '');
    this.props.alt = String(value ?? '');
    return this;
  }

  /** The chart host element is not exposed by the current charts runtime. */
  getHost(): HTMLElement[] {
    throw new Error(
      'since version 17.0.0, the getHost method is not available in the charts plugin, to use this method, please use the legacy-charts plugin.',
    );
  }

  /** Disegna su un canvas temporaneo del browser con le dimensioni arrotondate del grafico (almeno 1 pixel ciascuna) e restituisce un data URL PNG. */
  toImageSrc(): string {
    const canvas = document.createElement('canvas');
    const w = Math.max(1, Math.round(Number(this.width())));
    const h = Math.max(1, Math.round(Number(this.height())));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) paintChart(this, ctx, w, h);
    return canvas.toDataURL('image/png');
  }

  /** Racchiude l’esportazione sincrona del canvas in una promise risolta; non sposta il disegno fuori dal thread principale. */
  toImageSrcAsync(): Promise<string> {
    return Promise.resolve(this.toImageSrc());
  }

  override cloneContent(): HTMLElement {
    // The inherited fluent content getter also types the setter receiver; cloning the element preserves the runtime host.
    return (
      (this.content() as HTMLElement) ?? document.createElement('div')
    ).cloneNode(true) as HTMLElement;
  }
  override refreshContent(): void {
    this._changed();
  }

  // -------------------------------------------------------------- serialisation

  override toJSON(): JsonRecord {
    return chartToJSON(this);
  }

  /** Restores a chart from its serialised shape entry (trial JSON). */
  static fromShape(sheet: Worksheet, json: JsonRecord): Chart {
    const frame = json.shapeData?.graphicFrame ?? {};
    const off = frame.xfrm?.off ?? {};
    const chart = new Chart(
      sheet,
      String(json.name ?? 'Chart'),
      ChartType.columnClustered,
      Number(off.x ?? 0),
      Number(off.y ?? 0),
      Number(off.cx ?? 300),
      Number(off.cy ?? 200),
      '',
      0,
    );
    return restoreChart(chart, sheet, json, frame);
  }

  // -------------------------------------------------------------- rendering

  override _render(
    view: WorkbookRenderer,
    layer: HTMLElement,
    zIndex: number,
  ): void {
    super._render(view, layer, zIndex);
    renderChart(this, view);
  }
}

/** The trial stamps `plotArea.spPr.ln = {noFill:true}` when it re-lays-out the chart. */
export { refreshPlotAreaSpPr as normalizePlotAreaSpPr };

export { refsFor };
export { unionRange } from './chart-range.ts';
// TASK 102: the official contract declares these shared members on `Chart` itself (the class
// is a floating object with the same anchor/geometry surface as `FloatingObject`); install them
// as own members of the class prototype so the declared surface is real on `Chart`.
instanceProperties(Chart, 'typeName');
ownMembers(
  Chart,
  'allowMove',
  'allowResize',
  'content',
  'dynamicMove',
  'dynamicSize',
  'endColumn',
  'endColumnOffset',
  'endRow',
  'endRowOffset',
  'fixedPosition',
  'height',
  'isLocked',
  'isVisible',
  'name',
  'startColumn',
  'startColumnOffset',
  'startRow',
  'startRowOffset',
  'width',
  'x',
  'y',
);
