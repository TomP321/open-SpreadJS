import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { activeSheet, activeRanges } from './selection.ts';

/**
 * Trial rule (TASK 60 item 2 + TASK 156 `.probe/t156/dbg-chart4.mjs`, real mouse per cell):
 * the seven chart-preview split buttons are enabled when the selection covers more than one
 * cell — even a fully empty block — or when its single cell holds ANY stored value: a cell
 * carrying the empty STRING counts as having a value (trial ON at a `''` cell, OFF at a truly
 * untouched cell). The main "Charts" launcher (`insertChart`) follows the same rule
 * plus the feature-presence half in `chartsFeatureAvailable` below.
 */
export function chartPreviewEnabled(sheet: Worksheet): boolean {
  for (const range of activeRanges(sheet)) {
    const rowCount = Math.max(1, range.rowCount),
      colCount = Math.max(1, range.colCount);
    if (rowCount * colCount > 1) return true;
    const value = sheet.getValue(
      Math.max(0, range.row),
      Math.max(0, range.col),
    );
    if (value !== null && value !== undefined) return true;
  }
  return false;
}

/**
 * Second half of the trial's chart-launcher rule (paired with `?plugins=none`, see
 * `apps/designer-compare/test/data-regressions.spec.ts`): with the charts add-in not
 * loaded the trial greys out all eight Insert-tab chart launchers, because
 * `GC.Spread.Sheets.Charts` is missing and the commands would have nothing to call.
 * Sheetsmith ships its charts engine inside the core bundle, so this guard is inert in
 * this product — it exists so a host that loads the designer against a core build
 * without charts gets the trial's greyed-out ribbon instead of a throwing click.
 */
export function chartsFeatureAvailable(d: Designer): boolean {
  const chartType = d.gc?.Spread?.Sheets.Charts?.ChartType;
  return typeof chartType === 'object' && chartType !== null;
}

/**
 * The trial's full enable rule for `insertChart` and the seven chart-preview buttons.
 * TASK 70 (measured on the trial with paired probes): the trial does NOT evaluate this
 * rule on every ribbon render. Its state is computed when the designer is created and
 * recomputed only when the USER changes the selection (grid click/drag, keyboard, the
 * name box) — data or style writes through the API (the compare app's boot script!) fire
 * CellChanged/ValueChanged and even move the selection, yet the eight launchers stay
 * greyed out (`data-regressions.spec.ts`). So the value is cached on the designer:
 * `snapshotChartLauncherState` runs at construction, `invalidateChartLauncherState` runs
 * on user-marked `SelectionChanged` args (`byUser: true`, see core `sheet-selection.ts`)
 * and on active-sheet changes; every other render reads the cache.
 */
export function chartCommandsEnabled(d: Designer): boolean {
  const cache = d._chartLauncherState;
  if (cache && !cache.dirty) return cache.value;
  return snapshotChartLauncherState(d);
}

/** (Re)computes and caches the chart-launcher enabled state on the designer. */
export function snapshotChartLauncherState(d: Designer): boolean {
  const value =
    chartsFeatureAvailable(d) && chartPreviewEnabled(activeSheet(d));
  d._chartLauncherState = { value, dirty: false };
  return value;
}

/** Marks the cached chart-launcher state stale: the next read recomputes it (user selection change). */
export function invalidateChartLauncherState(d: Designer): void {
  if (d._chartLauncherState) d._chartLauncherState.dirty = true;
  else snapshotChartLauncherState(d);
}
