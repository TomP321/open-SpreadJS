/**
 * Data-label entries inside the chartSpace (`dLbls`). Measured black-box from
 * the trial: creating an entry writes a compact form; a second write expands
 * every series to the full template (numFmt + spPr + txPr). Chart-level sets
 * only ever turn flags ON (passing false keeps the previous value), while a
 * series-level `set()` writes the flags as given. Only the first pie series
 * carries leader lines; pie/doughnut series all carry the ext-list.
 */
import type { JsonRecord } from './types.ts';

export {
  typeDefaultLabelPosition,
  normalizeLabelPosition,
} from './dlabel-position.ts';
export type { DataLabelWrite } from './dlabel-entry.ts';
export { buildDataLabelEntry } from './dlabel-entry.ts';

/** The trial stamps `plotArea.spPr.ln = {noFill}` when the chart re-lays-out. */
export function refreshPlotAreaSpPr(space: JsonRecord): void {
  const spPr = space?.chart?.plotArea?.spPr;
  if (spPr && !spPr.ln) spPr.ln = { noFill: true };
  /* TASK 75 r5: a DataChart's plot surface carries the same no-line marker once the chart has
   * been laid out (the Designer sweep snapshots ~250 ms after the gallery insert). */
  const surface: JsonRecord | undefined =
    space?.chart?.plotArea?.plotAreaRegion?.plotSurface;
  if (surface?.spPr && !surface.spPr.ln) surface.spPr.ln = { noFill: true };
}
