import {
  SLICER_HEADER_HEIGHT,
  SLICER_ITEM_GAP,
  SLICER_LIST_TOP,
  SLICER_LIST_TOP_NO_HEADER,
  SLICER_ITEM_RIGHT,
  SLICER_ITEM_LEFT,
} from './types.ts';

export interface ItemRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ScrollbarRect {
  x: number;
  y: number;
  width: number;
  height: number;
  thumbY: number;
  thumbHeight: number;
  buttonHeight: number;
}

export interface SlicerLayout {
  headerHeight: number;
  rowPitch: number;
  boxHeight: number;
  rows: number;
  columns: number;
  capacity: number;
  scrollbar: ScrollbarRect | null;
  button(index: number): ItemRect;
}

/** Trial item box: first row 1px shorter; columns separated by a 3px gap. */
const ITEM_BOX_FIRST_EXTRA = 4;

const ITEM_BOX_EXTRA = 5;

const COLUMN_GAP = 3;

/** Trial scrollbar (pixel scan): thumb x 156..174 (19px: #c3c3c3 left edge,
 *  #cdcdcd fill, #bcbcbc right edge, #bbbbbb top row, #bebebe bottom row) over a
 *  18px #f0f0f0 track (157..174); track top = listTop, bottom = height-12;
 *  17px arrow zones (thumb top = listTop+17). Boxes get a 33px right inset. */
const SCROLLBAR_WIDTH = 19;

const SCROLLBAR_INSET = 33;

const SCROLLBAR_BUTTON_HEIGHT = 17;

/**
 * Item grid of the trial (pixel-scanned): row pitch = itemHeight + 7; the first
 * box starts at y=29 (y=4 without header) and is 1px shorter than the following
 * rows, which all sit on exact `listTop - 1 + n * pitch` boundaries (rows 1..n).
 * Row-major fill (left→right then down). When the items overflow, a 19px
 * scrollbar appears on the right and the item boxes shrink by that amount.
 */
export function slicerLayout(
  width: number,
  height: number,
  itemHeight: number,
  columnCount: number,
  count: number,
  showHeader = true,
): SlicerLayout {
  const headerHeight = SLICER_HEADER_HEIGHT;
  const rowPitch = itemHeight + SLICER_ITEM_GAP;
  const listTop = showHeader ? SLICER_LIST_TOP : SLICER_LIST_TOP_NO_HEADER;
  const boxHeight = itemHeight + ITEM_BOX_EXTRA;
  const rowTop = (row: number): number =>
    row === 0 ? listTop : listTop - 1 + row * rowPitch;
  const boxHeightOf = (row: number): number =>
    row === 0 ? itemHeight + ITEM_BOX_FIRST_EXTRA : boxHeight;
  let rows = 0;
  while (rows < 4096 && rowTop(rows) + boxHeightOf(rows) - 1 <= height - 1)
    rows++;
  rows = Math.max(1, rows);
  const columns = Math.max(1, columnCount);
  const capacity = rows * columns;
  const withBar = count > capacity;
  const rightInset = withBar ? SCROLLBAR_INSET : SLICER_ITEM_RIGHT;
  const usable = Math.max(
    1,
    width - SLICER_ITEM_LEFT - rightInset - (columns - 1) * COLUMN_GAP,
  );
  const columnWidth = usable / columns;
  const barBottom = height - 12;
  const rail = barBottom - listTop + 1 - 2 * SCROLLBAR_BUTTON_HEIGHT;
  const thumbHeight = Math.max(14, Math.ceil((rail * capacity) / (count + 1)));
  const scrollbar: ScrollbarRect | null = withBar
    ? {
        x: width - SCROLLBAR_WIDTH - 11,
        y: listTop,
        width: SCROLLBAR_WIDTH,
        height: barBottom - listTop + 1,
        thumbY: listTop + SCROLLBAR_BUTTON_HEIGHT,
        thumbHeight,
        buttonHeight: SCROLLBAR_BUTTON_HEIGHT,
      }
    : null;
  const button = (index: number): ItemRect => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    // Trial column grid (pixel scan): each column starts at floor(left + i*(w+gap))
    // and ends just before the next cumulative boundary, so a .5-wide column gives
    // widths 79/80 (not 80/80 with a rounded start).
    const x = Math.floor(
      SLICER_ITEM_LEFT + column * (columnWidth + COLUMN_GAP),
    );
    const end = Math.floor(
      SLICER_ITEM_LEFT + (column + 1) * columnWidth + column * COLUMN_GAP,
    );
    return { x, y: rowTop(row), width: end - x, height: boxHeightOf(row) };
  };
  return {
    headerHeight,
    rowPitch,
    boxHeight,
    rows,
    columns,
    capacity,
    scrollbar,
    button,
  };
}

/** Thumb offset for a scrolled list (trial keeps the thumb proportional). */
export function scrollbarThumbOffset(
  bar: ScrollbarRect,
  first: number,
  count: number,
  capacity: number,
): number {
  const rail = bar.height - 2 * bar.buttonHeight - bar.thumbHeight;
  const maxFirst = Math.max(1, count - capacity);
  return Math.round(rail * Math.max(0, Math.min(1, first / maxFirst)));
}
