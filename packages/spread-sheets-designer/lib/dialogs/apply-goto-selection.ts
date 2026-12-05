import type { DesignerApi as Designer } from '../designer-api.ts';
import { type Worksheet, internals } from '../core-internals.ts';
import type { Bounds } from '../data-engine.ts';

/**
 * Select `ranges` with `active` as the cursor. The core's `setActiveCell`
 * collapses the selection, so Go To / name box / Go To Special all apply the
 * selection through the sheet's multi-range primitive instead.
 */
export function applySelection(
  designer: Designer,
  sheet: Worksheet,
  ranges: Bounds[],
  active: { row: number; col: number },
): void {
  // TASK 147 (battery nameBox.typedB7): a designer-driven cell jump (name box Enter, Go To)
  // drops the selection of any shape/picture/chart the way clicking a cell does — otherwise
  // the name box keeps showing the shape's name after navigation (.probe nameBox Rect1 diff).
  // Core and compatible hosts expose these optional collections with differing declared types;
  // deselection only needs their common all/isSelected interface.
  const drop = sheet as unknown as {
    floatingObjects?: {
      all(): { isSelected(): boolean; isSelected(v: boolean): void }[];
    };
    pictures?: {
      all(): { isSelected(): boolean; isSelected(v: boolean): void }[];
    };
    shapes?: {
      all(): { isSelected(): boolean; isSelected(v: boolean): void }[];
    };
    charts?: {
      all(): { isSelected(): boolean; isSelected(v: boolean): void }[];
    };
  };
  for (const group of [
    drop.floatingObjects,
    drop.pictures,
    drop.shapes,
    drop.charts,
  ]) {
    for (const item of group?.all() ?? [])
      if (item.isSelected()) item.isSelected(false);
  }
  if (!ranges.length) {
    // TASK 70: designer-driven jumps move the selection through the core's USER path
    // (selection events fire with byUser; the trial recomputes ribbon caches there).
    const view = internals(sheet);
    if (view._userSetActiveCell)
      view._userSetActiveCell(active.row, active.col);
    else sheet.setActiveCell(active.row, active.col);
    return;
  }
  // TASK 161: header-style bands carry -1 in `row`/`col`; the cursor goes on the first cell of the band.
  active = { row: Math.max(0, active.row), col: Math.max(0, active.col) };
  const RangeCtor = designer.gc.Spread.Sheets.Range;
  const sheetView = internals(sheet);
  if (sheetView._setUserSelections) {
    sheetView._setUserSelections(
      ranges.map(
        (range) =>
          new RangeCtor(range.row, range.col, range.rowCount, range.colCount),
      ),
      active.row,
      active.col,
    );
  } else {
    for (const range of ranges)
      sheet.setSelection(range.row, range.col, range.rowCount, range.colCount);
  }
}
