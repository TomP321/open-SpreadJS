import type { Worksheet } from '../worksheet.ts';
import { count } from '../sheet-common.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function frozenRowCount(
  sheet: Worksheet,
  value?: number,
  topRow = 0,
): number | void {
  if (value === undefined) return Number(sheet.settings.frozenRowCount);
  count(value);
  const prev = Number(sheet.settings.frozenRowCount);
  sheet.settings.frozenRowCount = value;
  sheet.settings.topCellIndex = topRow + value;
  _freezeScrollAdjust(sheet, 'row', prev, value);
  sheet.invalidateLayout();
}

export function frozenColumnCount(
  sheet: Worksheet,
  value?: number,
  leftCol = 0,
): number | void {
  if (value === undefined) return Number(sheet.settings.frozenColCount);
  count(value);
  const prev = Number(sheet.settings.frozenColCount);
  sheet.settings.frozenColCount = value;
  sheet.settings.leftCellIndex = leftCol + value;
  _freezeScrollAdjust(sheet, 'col', prev, value);
  sheet.invalidateLayout();
}

/**
 * TASK 158 trial parity: changing the frozen leading band re-anchors the scrolled
 * band. Growing the band keeps the band's top row pinned to it (the trial shows the
 * same top row right below the new band); shrinking it scrolls the released rows in
 * and resets the offset to 0 (`top: 0` after `frozenRowCount(0)`).
 */
function _freezeScrollAdjust(
  sheet: Worksheet,
  axis: 'row' | 'col',
  prev: number,
  value: number,
): void {
  if (value === prev) return;
  const view =
    sheet.parent?.getActiveSheet() === sheet ? sheet._view() : undefined;
  if (!view) return;
  const lay =
    axis === 'row' ? sheet._rowLayout(VIEW) : sheet._columnLayout(VIEW);
  const cur = axis === 'row' ? view.scrollY : view.scrollX;
  const next =
    value < prev
      ? 0
      : Math.max(
          0,
          lay.prefixSum(
            Math.max(lay.indexAtOffset(lay.prefixSum(prev) + cur), value),
          ) - lay.prefixSum(value),
        );
  if (axis === 'row') view.setScroll(view.scrollX, next);
  else view.setScroll(next, view.scrollY);
}

export function frozenTrailingRowCount(
  sheet: Worksheet,
  value?: number,
  stickToEdge?: boolean,
): number | void {
  if (value === undefined) return Number(sheet.settings.frozenTrailingRowCount);
  count(value);
  sheet.settings.frozenTrailingRowCount = value;
  if (stickToEdge !== undefined)
    sheet.settings.frozenTrailingRowStickToEdge = stickToEdge;
  sheet.invalidateLayout();
}

export function frozenTrailingColumnCount(
  sheet: Worksheet,
  value?: number,
  stickToEdge?: boolean,
): number | void {
  if (value === undefined) return Number(sheet.settings.frozenTrailingColCount);
  count(value);
  sheet.settings.frozenTrailingColCount = value;
  if (stickToEdge !== undefined)
    sheet.settings.frozenTrailingColumnStickToEdge = stickToEdge;
  sheet.invalidateLayout();
}
