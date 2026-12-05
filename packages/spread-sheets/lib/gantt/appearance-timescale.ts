import { instanceProperties } from '../not-implemented.ts';
import { NonWorkingTimeStyle, TimescaleTier } from './appearance-styles.ts';

const DEV_NOT_IMPLEMENTED = '[OpenSheets] Not implemented';

/**
 * Controls a Gantt chart’s calendar labels and horizontal scale; zoom is relative to a 32-pixel day.
 * @remarks Viewport scrolling and automatic/range zoom are not implemented. Explicit zoom changes the scale and requests repaint.
 */
export class Timescale {
  /** @remarks Metadata; does not automatically fit the project. */
  autoFitMode: 'none' | 'project' = 'none';
  bottomTier = new TimescaleTier();
  /** @remarks Metadata; not applied to chart geometry. */
  margin = 0;
  /** @remarks Stored date bound; does not clamp the chart viewport. */
  maxDate = new Date(2030, 0, 1);
  middleTier = new TimescaleTier();
  /** @remarks Stored date bound; does not clamp the chart viewport. */
  minDate = new Date(2020, 0, 1);
  nonWorkingTime = new NonWorkingTimeStyle();
  /** @remarks Metadata; the header separator is drawn independently. */
  showScaleSeparator = true;
  /** Two bands are always drawn; mode 3 selects the top rather than middle upper band. */
  tierMode = 2;
  /** @remarks Metadata; the bottom band uses the fixed header style. */
  timescaleBottomTierTextStyle: Record<string, unknown> = {};
  /** @remarks Metadata; the middle band uses the fixed header style. */
  timescaleMiddleTierTextStyle: Record<string, unknown> = {};
  /** @remarks Metadata; the top band uses the fixed header style. */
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
  /** Today at 08:00 local time, computed on every read. */
  get currentDate(): Date { return new Date(new Date().setHours(8, 0, 0, 0)); }
  get zoomFactor(): number { return this.zoomValue; }
  /** @remarks Not implemented; warns in development and leaves the scale unchanged. */
  scroll(_pixels: number): void { warnTimescale('scroll'); }
  /** @remarks Not implemented; warns in development and leaves the scale unchanged. */
  scrollBy(_count: number, _unit: number): void { warnTimescale('scrollBy'); }
  /** @remarks Not implemented; warns in development and leaves the scale unchanged. */
  scrollOneTick(_forward: boolean): void { warnTimescale('scrollOneTick'); }
  /** @remarks Not implemented; warns in development and leaves the scale unchanged. */
  scrollTo(_date: Date, _percentOfViewport?: number): void { warnTimescale('scrollTo'); }
  /** @remarks Not implemented; warns in development and leaves the scale unchanged. */
  zoomAuto(): void { warnTimescale('zoomAuto'); }
  /** Increases scale by 25%; adjustTierUnit is ignored. */
  zoomIn(adjustTierUnit = true): void { void adjustTierUnit; this.zoomTo(this.zoomValue * 1.25, false); }
  /** Divides scale by 1.25; adjustTierUnit is ignored. */
  zoomOut(adjustTierUnit = true): void { void adjustTierUnit; this.zoomTo(this.zoomValue / 1.25, false); }
  /** Applies a finite positive scale and requests repaint; adjustTierUnit is ignored. */
  zoomTo(zoomFactor: number, adjustTierUnit = true): void {
    void adjustTierUnit;
    if (Number.isFinite(zoomFactor) && zoomFactor > 0) {
      this.zoomValue = zoomFactor;
      this._onChange?.();
    }
  }
  /** @remarks Not implemented; warns in development and leaves the scale unchanged. */
  zoomToRange(_start: Date, _end: Date, _adjustTierUnit?: boolean): void { warnTimescale('zoomToRange'); }
}

instanceProperties(Timescale, 'autoFitMode', 'bottomTier', 'margin', 'maxDate', 'middleTier', 'minDate',
  'nonWorkingTime', 'showScaleSeparator', 'tierMode', 'timescaleBottomTierTextStyle',
  'timescaleMiddleTierTextStyle', 'timescaleTopTierTextStyle', 'topTier');

function warnTimescale(method: string): void {
  if (typeof process === 'undefined' || process.env.NODE_ENV !== 'production')
    console.warn(`${DEV_NOT_IMPLEMENTED}: Timescale.${method} requires the Gantt chart viewport.`);
}
