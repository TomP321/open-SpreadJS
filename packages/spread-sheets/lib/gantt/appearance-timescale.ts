import { instanceProperties } from '../not-implemented.ts';
import { NonWorkingTimeStyle, TimescaleTier } from './appearance-styles.ts';

const DEV_NOT_IMPLEMENTED = '[OpenSheets] Not implemented';

/**
 * Timescale of a Gantt chart. The data members reproduce the trial-observed defaults. The
 * scroll and zoom methods depend on the chart viewport (not implemented yet), so they only
 * keep the zoom factor and warn in development builds.
 */
export class Timescale {
  autoFitMode: 'none' | 'project' = 'none';
  bottomTier = new TimescaleTier();
  margin = 0;
  maxDate = new Date(2030, 0, 1);
  middleTier = new TimescaleTier();
  minDate = new Date(2020, 0, 1);
  nonWorkingTime = new NonWorkingTimeStyle();
  showScaleSeparator = true;
  tierMode = 2;
  timescaleBottomTierTextStyle: Record<string, unknown> = {};
  timescaleMiddleTierTextStyle: Record<string, unknown> = {};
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
  get currentDate(): Date { return new Date(new Date().setHours(8, 0, 0, 0)); }
  get zoomFactor(): number { return this.zoomValue; }
  scroll(_pixels: number): void { warnTimescale('scroll'); }
  scrollBy(_count: number, _unit: number): void { warnTimescale('scrollBy'); }
  scrollOneTick(_forward: boolean): void { warnTimescale('scrollOneTick'); }
  scrollTo(_date: Date, _percentOfViewport?: number): void { warnTimescale('scrollTo'); }
  zoomAuto(): void { warnTimescale('zoomAuto'); }
  zoomIn(adjustTierUnit = true): void { void adjustTierUnit; this.zoomTo(this.zoomValue * 1.25, false); }
  zoomOut(adjustTierUnit = true): void { void adjustTierUnit; this.zoomTo(this.zoomValue / 1.25, false); }
  zoomTo(zoomFactor: number, adjustTierUnit = true): void {
    void adjustTierUnit;
    if (Number.isFinite(zoomFactor) && zoomFactor > 0) {
      this.zoomValue = zoomFactor;
      this._onChange?.();
    }
  }
  zoomToRange(_start: Date, _end: Date, _adjustTierUnit?: boolean): void { warnTimescale('zoomToRange'); }
}

instanceProperties(Timescale, 'autoFitMode', 'bottomTier', 'margin', 'maxDate', 'middleTier', 'minDate',
  'nonWorkingTime', 'showScaleSeparator', 'tierMode', 'timescaleBottomTierTextStyle',
  'timescaleMiddleTierTextStyle', 'timescaleTopTierTextStyle', 'topTier');

function warnTimescale(method: string): void {
  if (typeof process === 'undefined' || process.env.NODE_ENV !== 'production')
    console.warn(`${DEV_NOT_IMPLEMENTED}: Timescale.${method} requires the Gantt chart viewport.`);
}
