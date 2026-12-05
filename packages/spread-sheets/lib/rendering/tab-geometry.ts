/** Host-area split between the viewport, the tab strip and the scrollbar bands (TabStripPosition). */
export interface TabStripGeometry {
  position: number;
  vertical: boolean;
  viewportX: number;
  viewportY: number;
  viewWidth: number;
  viewHeight: number;
  stripX: number;
  stripY: number;
  stripWidth: number;
  stripHeight: number;
  /** Length of the tab strip along its own axis. */
  stripLength: number;
  /** Horizontal scrollbar origin and length in host coordinates. */
  hscrollX: number;
  hscrollLength: number;
  /** The tabStripRatio splitter only exists while the strip sits at the bottom. */
  splitter: boolean;
}

export const TAB_STRIP_THICKNESS = 28;
/** Trial (probes .probe/t54/probe-t54-strip54.json, gantt-grid): a TableSheet/GanttSheet tab
 *  carries its own bottom band — 18px strip canvas (the trial reserves exactly 18px on the
 *  right edge and 18px for the band; the classic 28px strip / 22px scrollbar bands do not apply). */
export const TABLE_SHEET_BAND_THICKNESS = 18;

export function tabStripGeometry(
  width: number,
  height: number,
  options: Record<string, unknown>,
  tableSheetBand = false,
): TabStripGeometry {
  const visible = options.tabStripVisible !== false;
  const thickness = tableSheetBand
    ? TABLE_SHEET_BAND_THICKNESS
    : TAB_STRIP_THICKNESS;
  const position = visible ? Number(options.tabStripPosition ?? 0) : 0;
  const vertical = position === 2 || position === 3;
  const top = position === 1;
  const stripWidth = Math.max(80, Number(options.tabStripWidth) || 80);
  let scrollbarWidth: number;
  if (tableSheetBand) scrollbarWidth = TABLE_SHEET_BAND_THICKNESS;
  else scrollbarWidth = options.showVerticalScrollbar ? 22 : 0;
  const viewWidth = Math.max(
    0,
    width - (vertical ? stripWidth : 0) - scrollbarWidth,
  );
  let band: number;
  if (visible) band = thickness;
  else band = options.showHorizontalScrollbar ? 22 : 0;
  const viewHeight = Math.max(0, height - (top ? thickness : 0) - band);
  const viewportX = position === 2 ? stripWidth : 0;
  const viewportY = top ? thickness : 0;
  let tabLength: number;
  if (vertical) tabLength = height;
  else if (top) tabLength = viewWidth;
  else tabLength = Math.round(viewWidth * Number(options.tabStripRatio ?? 0.5));
  const stripX = position === 3 ? width - stripWidth : 0;
  const stripY = top || vertical ? 0 : viewportY + viewHeight;
  let strip: Pick<
    TabStripGeometry,
    'stripX' | 'stripY' | 'stripWidth' | 'stripHeight' | 'stripLength'
  >;
  if (visible)
    strip = {
      stripX,
      stripY,
      stripWidth: vertical ? stripWidth : tabLength,
      stripHeight: vertical ? height : thickness,
      stripLength: tabLength,
    };
  else
    strip = {
      stripX: 0,
      stripY: viewportY + viewHeight,
      stripWidth: 0,
      stripHeight: 0,
      stripLength: 0,
    };
  const hscrollLength =
    strip.stripWidth === 0 || vertical || top
      ? viewWidth
      : Math.max(0, viewWidth - strip.stripLength);
  return {
    position: visible ? position : 0,
    vertical: visible && vertical,
    viewportX,
    viewportY,
    viewWidth,
    viewHeight,
    ...strip,
    hscrollX:
      viewportX + (visible && !vertical && !top ? strip.stripLength : 0),
    hscrollLength,
    splitter: visible && position === 0,
  };
}

/** Horizontal tab placement: every tab is preceded by a 1px separator (trial pitch w+1). */
export function horizontalTabSlots(
  start: number,
  widths: number[],
  limit: number,
): { slots: { index: number; x: number; width: number }[]; end: number } {
  const slots: { index: number; x: number; width: number }[] = [];
  let x = start;
  for (let i = 0; i < widths.length && x <= limit; i++) {
    slots.push({ index: i, x: x + 1, width: widths[i] });
    x += widths[i] + 1;
  }
  return { slots, end: x };
}

/** Vertical tabs run in a fixed 22px pitch (21px body + 1px separator) from y=29; the bottom 30px band belongs to the navigation arrows. */
export function verticalTabSlots(
  length: number,
  start = 29,
): { index: number; y: number }[] {
  return Array.from(
    { length: Math.max(0, Math.floor((length - start - 21 - 30) / 22) + 1) },
    (_, i) => ({ index: i, y: start + i * 22 }),
  );
}
