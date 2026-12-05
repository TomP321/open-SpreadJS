import type { GC } from '@mescius/spread-sheets';
import { extendView } from './view-helpers.ts';

/* ------------------------------------------------------ outline internals --- */

/**
 * Row/column outline (`sheet.rowOutlines` / `sheet.columnOutlines`) as our core implements
 * it: the ribbon Show Detail materialises the collapsed group's summary marker through this
 * non-contract member (TASK 75 probe — the trial serialises the marker at the group start).
 */
export interface OutlineInternals {
  _touchSummaryMarker?(index: number): void;
}
export function outlinesOf(
  outline: GC.Spread.Sheets.Outlines.Outline,
): OutlineInternals & GC.Spread.Sheets.Outlines.Outline {
  return extendView<OutlineInternals, GC.Spread.Sheets.Outlines.Outline>(
    outline,
  );
}
