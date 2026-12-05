/* TASK 93 item 3: the formula sparklines the official Designer offers under
 * Insert ▸ Sparklines. Black-box measurements on the running trial (server
 * 5186, `?side=official`) split the 23 gallery entries into:
 *  - the generic "Create Sparklines" dialog (349x248: Data Range + Location
 *    Range + a checked `isFormulaSparkline` checkbox): LINE, AREA, COLUMN,
 *    WINLOSS, PIE, STACKED, CASCADE, PARETO, HISTOGRAM, SCATTER, SPREADS, BOXPLOT;
 *  - per-type dialogs with one input per formula argument (labels measured
 *    verbatim, e.g. `PlannedValue:` / `ColorPositive:`): HBAR (298x167), VBAR,
 *    MONTH (508x251), YEAR (508x251), BULLET (488x267), GAUGEKPI (578x380),
 *    PROGRESS (498x200), RANGEBLOCK (328x233), VARIANCE (508x237),
 *    LOLLIPOP VARIANCE (508x277), IMAGE (548x296).
 * OK writes the formula into the (single-cell) Location Range; the core draws
 * every one of them through `features/sparkline-draw.ts`. */
import type { SparkDialogSpec } from './sparkline-dialog-specs/types.ts';
import { barCalendarSpecs } from './sparkline-dialog-specs/bar-calendar.ts';
import { kpiSpecs } from './sparkline-dialog-specs/kpi.ts';
import { rangeVarianceImageSpecs } from './sparkline-dialog-specs/range-variance-image.ts';

export type {
  SparkField,
  SparkDialogSpec,
} from './sparkline-dialog-specs/types.ts';
export { SPARKLINE_COMMAND_FUNCTIONS } from './sparkline-dialog-specs/commands.ts';

/** The custom dialog specs (the generic ones are not listed). */
export const SPARK_DIALOG_SPECS: Record<string, SparkDialogSpec> = {
  ...barCalendarSpecs,
  ...kpiSpecs,
  ...rangeVarianceImageSpecs,
};

/**
 * The trial's generic-dialog families: the gallery items whose dialog only
 * offers Data Range / Location Range / isFormulaSparkline (measured list).
 * LINE/COLUMN/WINLOSS split multi-series data across one location cell per
 * series; every other generic type writes one formula into a single cell.
 */
export function isGenericSparklineDialog(fn: string): boolean {
  return !SPARK_DIALOG_SPECS[fn];
}
