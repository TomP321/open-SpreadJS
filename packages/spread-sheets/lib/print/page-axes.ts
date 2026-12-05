import type { Worksheet } from '../worksheet.ts';
import type { PrintInfo } from './print-info.ts';
import { splitAxis, sumRange } from './axis-split.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

export function paginateAxes(
  sheet: Worksheet,
  pi: PrintInfo,
  bounds: { row1: number; row2: number; col1: number; col2: number },
  area: { width: number; height: number },
) {
  const rowLayout = sheet._rowLayout();
  const colLayout = sheet._columnLayout();
  const showRowHeader = resolveVisibility(
    pi.showRowHeader(),
    sheet.options.rowHeaderVisible !== false,
  );
  const showColHeader = resolveVisibility(
    pi.showColumnHeader(),
    sheet.options.colHeaderVisible !== false,
  );
  const rowHeaderWidth = showRowHeader ? sheet.dimensions.rowHeaderColWidth : 0;
  const colHeaderHeight = showColHeader
    ? sheet.dimensions.colHeaderRowHeight
    : 0;
  // The const assertion preserves the fixed two-element readonly row tuple type.
  const repeatRowRange =
    pi.repeatRowStart() >= 0 && pi.repeatRowEnd() >= pi.repeatRowStart()
      ? ([pi.repeatRowStart(), pi.repeatRowEnd()] as const)
      : null;
  // Likewise, retain the readonly column tuple rather than a variable-length array.
  const repeatColRange =
    pi.repeatColumnStart() >= 0 &&
    pi.repeatColumnEnd() >= pi.repeatColumnStart()
      ? ([pi.repeatColumnStart(), pi.repeatColumnEnd()] as const)
      : null;
  const inRange = (
    i: number,
    range: readonly [number, number] | null,
  ): boolean => !!range && i >= range[0] && i <= range[1];
  // Skip repeated rows/columns when splitting the page body.
  const bodyRowLayout = {
    getSize: (i: number): number => rowLayout.getSize(i),
    isVisible: (i: number): boolean =>
      rowLayout.isVisible(i) &&
      !inRange(i, repeatRowRange) &&
      !(i < bounds.row1 || i > bounds.row2),
  };
  const bodyColLayout = {
    getSize: (i: number): number => colLayout.getSize(i),
    isVisible: (i: number): boolean =>
      colLayout.isVisible(i) &&
      !inRange(i, repeatColRange) &&
      !(i < bounds.col1 || i > bounds.col2),
  };
  const repeatRowSize = repeatRowRange
    ? sumRange(rowLayout, repeatRowRange[0], repeatRowRange[1])
    : 0;
  const repeatColSize = repeatColRange
    ? sumRange(colLayout, repeatColRange[0], repeatColRange[1])
    : 0;
  const base = pi.zoomFactor();
  let scale = base;
  // Fit-to-page scaling: shrink so the requested page counts hold; fit-to
  // never enlarges beyond the current "Adjust to" scale.
  const fitW = pi.fitPagesWide(),
    fitH = pi.fitPagesTall();
  if (fitW > 0) {
    const needed =
      sumRange(colLayout, bounds.col1, bounds.col2) -
      (repeatColRange ? repeatColSize : 0);
    const avail = area.width - rowHeaderWidth - repeatColSize;
    if (needed > 0) scale = Math.min(scale, (avail * fitW) / needed);
  }
  if (fitH > 0) {
    const needed =
      sumRange(rowLayout, bounds.row1, bounds.row2) -
      (repeatRowRange ? repeatRowSize : 0);
    const avail = area.height - colHeaderHeight - repeatRowSize;
    if (needed > 0) scale = Math.min(scale, (avail * fitH) / needed);
  }
  // Official (TASK 117 probe `v2-official-fit1w.pdf`: 13.5 pt row pitch =
  // 615/678 floored): a fit-to-page shrink is rounded DOWN to whole
  // percent before it is applied.
  if ((fitW > 0 || fitH > 0) && scale < base)
    scale = Math.floor(scale * 100) / 100;
  const manualRow = (i: number): boolean => sheet.getRowPageBreak(i);
  const manualCol = (i: number): boolean => sheet.getColumnPageBreak(i);
  const rowSplit = splitAxis(
    bodyRowLayout,
    bounds.row1,
    bounds.row2,
    manualRow,
    area.height - colHeaderHeight - repeatRowSize * scale,
    scale,
  );
  const colSplit = splitAxis(
    bodyColLayout,
    bounds.col1,
    bounds.col2,
    manualCol,
    area.width - rowHeaderWidth - repeatColSize * scale,
    scale,
  );
  return {
    rowHeaderWidth,
    colHeaderHeight,
    repeatRowRange,
    repeatColRange,
    repeatRowSize,
    repeatColSize,
    base,
    scale,
    rowSplit,
    colSplit,
  };
}

function resolveVisibility(value: number, sheetVisible: boolean): boolean {
  switch (value) {
    case Print.PrintVisibilityType.hide:
      return false;
    case Print.PrintVisibilityType.show:
    case Print.PrintVisibilityType.showOnce:
      return true;
    default:
      return sheetVisible;
  }
}
