import { sheetChrome } from '../sheet-chrome.ts';
import { tabStripGeometry } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function layout(renderer: WorkbookRenderer): void {
  const s = renderer.sheet;
  if (!s) return;
  if (s !== renderer.currentSheet) {
    const owner = renderer._scrollOwner ?? renderer.currentSheet;
    if (owner)
      renderer.offsets.set(owner, [renderer.scrollX, renderer.scrollY]);
    [renderer.scrollX, renderer.scrollY] = renderer.offsets.get(s) ?? [0, 0];
    renderer._scrollOwner = s;
    renderer.currentSheet = s;
    renderer.styleCache.clear();
    renderer.fullDirty = true;
    // TASK 138 (battery `n-ctrl-page-down`): first render of a sheet materializes its area
    // default styles in `toJSON()` — exactly where the trial creates the sheet view.
    s._openDefaultNodes();
  }
  renderer.width = renderer.root.clientWidth;
  renderer.height = renderer.root.clientHeight;
  const opts = renderer.workbook.options;
  // TableSheet/GanttSheet tabs carry the trial's 18px bottom band instead of the classic
  // 28px tab strip + 22px scrollbar band; the trial's own scrollbars there are DOM-only
  // (fully transparent — probe t54-strip54 band/scrollbar dumps).
  const tableSheetBand = '_isTableSheet' in s;
  const geometry = tabStripGeometry(
    renderer.width,
    renderer.height,
    opts,
    tableSheetBand,
  );
  renderer.viewportX = geometry.viewportX;
  renderer.viewportY = geometry.viewportY;
  renderer.viewWidth = geometry.viewWidth;
  renderer.viewHeight = geometry.viewHeight;
  renderer.tabVertical = geometry.vertical;
  renderer.tabPosition = geometry.position;
  renderer.hscrollExtent = geometry.hscrollLength;
  renderer.zoom = s.zoom();
  // TASK 53: a `ReportSheet` in Preview/PaginatedPreview has no header band at all (trial).
  const chrome = sheetChrome(s);
  const rowHeaders = chrome.headers && s.options.rowHeaderVisible;
  const colHeaders = chrome.headers && s.options.colHeaderVisible;
  renderer.rowGutter = rowHeaders ? renderer.outlineGutter(s.rowOutlines) : 0;
  renderer.colGutter = colHeaders
    ? renderer.outlineGutter(s.columnOutlines)
    : 0;
  renderer.headerWidth = rowHeaders
    ? s._columnLayout(2).prefixSum(s.getColumnCount(2)) * renderer.zoom +
      renderer.rowGutter
    : 0;
  renderer.headerHeight = colHeaders
    ? s._rowLayout(1).prefixSum(s.getRowCount(1)) * renderer.zoom +
      renderer.colGutter
    : 0;
  renderer.sizeCanvas(
    renderer.canvas,
    renderer.context,
    renderer.viewWidth,
    renderer.viewHeight,
  );
  renderer.sizeCanvas(
    renderer.overlay,
    renderer.selectionContext,
    renderer.viewWidth,
    renderer.viewHeight,
  );
  renderer.canvas.style.left = `${geometry.viewportX}px`;
  renderer.canvas.style.top = `${geometry.viewportY}px`;
  renderer.overlay.style.left = `${geometry.viewportX}px`;
  renderer.overlay.style.top = `${geometry.viewportY}px`;
  renderer.sizeCanvas(
    renderer.tabs,
    renderer.tabContext,
    geometry.stripWidth,
    geometry.stripHeight,
  );
  renderer.tabs.style.left = `${geometry.stripX}px`;
  renderer.tabs.style.top = `${geometry.stripY}px`;
  const stripEdge =
    renderer.root.querySelector<HTMLElement>('.gc-tab-strip-edge')!;
  // TASK 56 (`t56-strip-geometry` DOM + canvas read-back): the trial paints the edge line inside the
  // tab-strip canvas up to the allocation, and the rest of the band (over the horizontal scrollbar)
  // carries a plain #ababab hairline that stops where the vertical scrollbar corner begins.
  Object.assign(stripEdge.style, {
    top: `${geometry.viewportY + renderer.viewHeight}px`,
    left: `${geometry.viewportX + geometry.stripWidth}px`,
    width: `${Math.max(0, renderer.viewWidth - geometry.stripWidth)}px`,
    display:
      opts.tabStripVisible &&
      !tableSheetBand &&
      geometry.stripWidth < renderer.viewWidth
        ? ''
        : 'none',
  });
  stripEdge.style.background = '#ababab';
  const split = renderer.root.querySelector<HTMLElement>(
    '.gc-hscrollbar-splitter',
  )!;
  Object.assign(split.style, {
    top: `${geometry.viewportY + renderer.viewHeight}px`,
    left: `${geometry.stripX + geometry.stripLength - 32}px`,
    height: `${geometry.stripHeight}px`,
    display:
      geometry.splitter && opts.tabStripVisible && !tableSheetBand
        ? ''
        : 'none',
  });
  renderer.vertical.root.style.display =
    opts.showVerticalScrollbar && !tableSheetBand ? '' : 'none';
  Object.assign(renderer.vertical.root.style, {
    left: `${geometry.viewportX + renderer.viewWidth + 4}px`,
    top: `${geometry.viewportY}px`,
    height: `${renderer.viewHeight}px`,
  });
  renderer.horizontal.root.style.display =
    opts.showHorizontalScrollbar && !tableSheetBand ? '' : 'none';
  Object.assign(renderer.horizontal.root.style, {
    left: `${geometry.hscrollX}px`,
    top: `${geometry.viewportY + renderer.viewHeight + (opts.tabStripVisible ? 7 : 4)}px`,
    width: `${geometry.hscrollLength}px`,
  });
  renderer.computeSlots();
  renderer.updateScrollbars();
  renderer.root.setAttribute('aria-rowcount', String(s.getRowCount()));
  renderer.root.setAttribute('aria-colcount', String(s.getColumnCount()));
  renderer.layoutDirty = false;
}
