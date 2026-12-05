import { instanceProperties } from '../not-implemented.ts';
import { NonWorkingTimeStyle, TimescaleTier } from './appearance-styles.ts';

const DEV_NOT_IMPLEMENTED = '[Sheetsmith] Not implemented';

/**
 * Controlla le etichette del calendario e la scala orizzontale del grafico Gantt; lo zoom è relativo a un giorno di 32 pixel.
 * @remarks Non implementati lo scorrimento del viewport e lo zoom automatico o per intervallo. Lo zoom esplicito modifica la scala e richiede il ridisegno.
 */
export class Timescale {
  /** @remarks Metadato; non adatta automaticamente la scala al progetto. */
  autoFitMode: 'none' | 'project' = 'none';
  bottomTier = new TimescaleTier();
  /** @remarks Metadato; non si applica alla geometria del grafico. */
  margin = 0;
  /** @remarks Limite di data conservato; non vincola il viewport del grafico. */
  maxDate = new Date(2030, 0, 1);
  middleTier = new TimescaleTier();
  /** @remarks Limite di data conservato; non vincola il viewport del grafico. */
  minDate = new Date(2020, 0, 1);
  nonWorkingTime = new NonWorkingTimeStyle();
  /** @remarks Metadato; il separatore dell'intestazione viene disegnato indipendentemente. */
  showScaleSeparator = true;
  /** Vengono sempre disegnate due fasce; la modalità 3 usa come fascia in alto quella superiore anziché quella centrale. */
  tierMode = 2;
  /** @remarks Metadato; la fascia inferiore usa lo stile fisso dell'intestazione. */
  timescaleBottomTierTextStyle: Record<string, unknown> = {};
  /** @remarks Metadato; la fascia centrale usa lo stile fisso dell'intestazione. */
  timescaleMiddleTierTextStyle: Record<string, unknown> = {};
  /** @remarks Metadato; la fascia superiore usa lo stile fisso dell'intestazione. */
  timescaleTopTierTextStyle: Record<string, unknown> = {};
  topTier = new TimescaleTier();
  private zoomValue = 1.449462890625;
  /** Set by the owning sheet so style/zoom changes repaint the Gantt chart part. */
  _onChange: (() => void) | undefined;
  constructor() {
    this.topTier.unit = 1;
    this.middleTier.unit = 6;
    this.bottomTier.unit = 7;
    this.bottomTier.labelAlign = 'Center';
  }
  /** Data odierna alle 08:00 locali, calcolata a ogni lettura. */
  get currentDate(): Date {
    return new Date(new Date().setHours(8, 0, 0, 0));
  }
  get zoomFactor(): number {
    return this.zoomValue;
  }
  /** @remarks Non implementato; emette un avviso in sviluppo e lascia invariata la scala. */
  scroll(_pixels: number): void {
    warnTimescale('scroll');
  }
  /** @remarks Non implementato; emette un avviso in sviluppo e lascia invariata la scala. */
  scrollBy(_count: number, _unit: number): void {
    warnTimescale('scrollBy');
  }
  /** @remarks Non implementato; emette un avviso in sviluppo e lascia invariata la scala. */
  scrollOneTick(_forward: boolean): void {
    warnTimescale('scrollOneTick');
  }
  /** @remarks Non implementato; emette un avviso in sviluppo e lascia invariata la scala. */
  scrollTo(_date: Date, _percentOfViewport?: number): void {
    warnTimescale('scrollTo');
  }
  /** @remarks Non implementato; emette un avviso in sviluppo e lascia invariata la scala. */
  zoomAuto(): void {
    warnTimescale('zoomAuto');
  }
  /** Aumenta la scala del 25%; adjustTierUnit viene ignorato. */
  zoomIn(adjustTierUnit = true): void {
    void adjustTierUnit;
    this.zoomTo(this.zoomValue * 1.25, false);
  }
  /** Divide la scala per 1,25; adjustTierUnit viene ignorato. */
  zoomOut(adjustTierUnit = true): void {
    void adjustTierUnit;
    this.zoomTo(this.zoomValue / 1.25, false);
  }
  /** Applica una scala finita positiva e richiede il ridisegno; adjustTierUnit viene ignorato. */
  zoomTo(zoomFactor: number, adjustTierUnit = true): void {
    void adjustTierUnit;
    if (Number.isFinite(zoomFactor) && zoomFactor > 0) {
      this.zoomValue = zoomFactor;
      this._onChange?.();
    }
  }
  /** @remarks Non implementato; emette un avviso in sviluppo e lascia invariata la scala. */
  zoomToRange(_start: Date, _end: Date, _adjustTierUnit?: boolean): void {
    warnTimescale('zoomToRange');
  }
}

instanceProperties(
  Timescale,
  'autoFitMode',
  'bottomTier',
  'margin',
  'maxDate',
  'middleTier',
  'minDate',
  'nonWorkingTime',
  'showScaleSeparator',
  'tierMode',
  'timescaleBottomTierTextStyle',
  'timescaleMiddleTierTextStyle',
  'timescaleTopTierTextStyle',
  'topTier',
);

function warnTimescale(method: string): void {
  if (typeof process === 'undefined' || process.env.NODE_ENV !== 'production')
    console.warn(
      `${DEV_NOT_IMPLEMENTED}: Timescale.${method} requires the Gantt chart viewport.`,
    );
}
