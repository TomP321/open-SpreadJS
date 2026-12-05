import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import {
  type SortLevel,
  currentRegion,
  type Bounds,
  lineLooksLikeHeader,
} from '../data-engine.ts';
import { boundsFromSelection } from './data-dialog-selection.ts';

export function sortDataFromSelection(
  designer: Designer,
  previous?: {
    levels?: SortLevel[];
    hasHeaders?: boolean;
    byRows?: boolean;
  } | null,
): DialogData {
  const selection = boundsFromSelection(designer);
  const sheet = designer.getWorkbook().getActiveSheet();
  /* TASK 146 battery (sort-filter/customSortEditing.checked): the trial always sizes the Sort
   * range to the CURRENT REGION around the selection (also for multi-cell selections), so a
   * partial selection (B2:C5 in the A1:C5 block) opens with "My data has headers" checked. */
  const full = currentRegion(sheet, selection);
  /* TASK 149 (probe5-sort, official): with a partial-column selection (B2:C5) the "Sort by"
   * combo offers only the SELECTION's column headers (Q1/Q2) and OK reorders only those
   * columns (column A stays put) — the row span still comes from the current region. */
  /* TASK 149 re-check against TASK 107 probe G: the column clamp applies to MULTI-column
   * selections only — a single-cell (or single-column) selection still expands to the whole
   * current region (task107: C1 opens over A1:C5 as "Column C"). */
  const plain =
    selection.col >= 0 &&
    selection.row >= 0 &&
    selection.colCount > 1 &&
    selection.rowCount > 0;
  const col = plain ? Math.max(full.col, selection.col) : full.col;
  const right = plain
    ? Math.min(full.col + full.colCount, selection.col + selection.colCount)
    : full.col + full.colCount;
  const region: Bounds = {
    row: full.row,
    rowCount: full.rowCount,
    col,
    colCount: Math.max(1, right - col),
  };
  /* TASK 107 (trial probe G): a multi-row selection guesses the header line from its own
   * first row. TASK 113 (re-measured, .probe/t113/sort-rule-probe.mjs): with a single-cell
   * selection the trial expands to the current region and keeps "My data has headers" ON
   * only when that region starts ABOVE the selection (B2 in A1:F5 → Q1, checked); a cell
   * that IS the block's first row (C1) opens UNchecked as "Column C". */
  /* TASK 146 battery (sort-filter/customSortEditing.checked "My data has headers"): with a
   * PARTIAL multi-row selection (B2:C5 in the A1:C5 block) the trial still expands to the
   * current region and reads the header from the REGION's first row (checked). TASK 113 rule
   * kept: a selection that IS the block's first row (C1) opens UNchecked as "Column C". */
  const hasHeaders =
    region.row === selection.row
      ? selection.rowCount > 1 &&
        lineLooksLikeHeader(sheet, region.row, region.col, region.colCount)
      : region.row < selection.row &&
        region.rowCount > 1 &&
        lineLooksLikeHeader(sheet, region.row, region.col, region.colCount);
  // TASK 146 battery + screenshot (.probe/t146/shots/customSortEditing-official.png): the trial
  // opens the Sort dialog with an EMPTY "Sort by" combo (the level exists, no column picked).
  const levels: SortLevel[] = previous?.levels?.length
    ? previous.levels.map((level) => ({
        ...level,
        column: level.column < region.colCount ? level.column : -1,
      }))
    : [{ column: -1, sortOn: 'Values', order: 'A to Z', color: '' }];
  return {
    kind: 'sort',
    region,
    hasHeaders,
    byRows: previous?.byRows !== false,
    levels,
    selected: 0,
    optionsOpen: false,
  };
}
