import type { PivotSlicerTarget } from './pivot-slicer-target.ts';

/** Pivot-bound timeline data: the field's distinct dates, sorted, plus selection push. */
export class PivotTimelineData {
  /** Unique date times (ms) of the bound field, ascending. */
  times: number[] = [];

  constructor(
    private target: () => PivotSlicerTarget | undefined,
    readonly sourceField: string,
  ) {
    this.refresh();
  }

  refresh(): void {
    this.times = this.target()?._timelineDates(this.sourceField) ?? [];
  }

  /** Push a selection range (ms bounds, inclusive) into the pivot; null clears it. */
  select(from: number | null, to: number | null): void {
    if (from === null || to === null || !this.times.length) {
      this.target()?._setTimelineSelection(this.sourceField, null);
      return;
    }
    this.target()?._setTimelineSelection(this.sourceField, {
      from: String(from),
      to: String(to),
    });
  }
}
