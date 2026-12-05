import { sheetChrome } from '../sheet-chrome.ts';
import { cachedImage } from '../features/image-cache.ts';
import { canvasColor as resolveColor, withAlpha } from '../colors.ts';
import { Range } from '../primitives.ts';
import { element, type AxisSlot } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import { paintBackgrounds } from './paint-backgrounds.ts';
import { paintContents } from './paint-contents.ts';
import { paintHooks } from './paint-hooks.ts';
import { drawValidationTip } from './validation-tip.ts';

export function paint(renderer: WorkbookRenderer): void {
  const s = renderer.sheet;
  if (
    renderer.destroyed ||
    renderer.workbook.isPaintSuspended() ||
    s?.isPaintSuspended()
  )
    return;
  const start = performance.now();
  if (
    renderer.layoutDirty ||
    s !== renderer.currentSheet ||
    renderer.width !== renderer.root.clientWidth ||
    renderer.height !== renderer.root.clientHeight
  )
    renderer.layout();
  if (!s || !renderer.width || !renderer.height) return;
  if (renderer.styleCache.size > 15000) renderer.styleCache.clear();
  const ctx = renderer.context;
  ctx.save();
  if (!renderer.fullDirty && renderer.dirtyCells.length) {
    ctx.beginPath();
    // Whole visible row includes both old and new text overflow and shared border edges.
    for (const [row] of renderer.dirtyCells) {
      const slot = renderer.rows.find((r) => r.index === row);
      if (slot)
        ctx.rect(
          renderer.headerWidth,
          Math.max(slot.min, slot.position - 3),
          renderer.viewWidth - renderer.headerWidth,
          slot.size + 6,
        );
    }
    ctx.clip();
  }
  ctx.fillStyle =
    '_isTableSheet' in s
      ? 'white'
      : resolveColor(
          String(renderer.workbook.options.grayAreaBackColor ?? 'white'),
        );
  ctx.fillRect(0, 0, renderer.viewWidth, renderer.viewHeight);
  const bottom = Math.min(
    renderer.viewHeight,
    renderer.headerHeight +
      s._rowLayout().prefixSum(s.getRowCount()) * renderer.zoom,
  );
  const right = Math.min(
    renderer.viewWidth,
    renderer.headerWidth +
      s._columnLayout().prefixSum(s.getColumnCount()) * renderer.zoom,
  );
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, right, bottom);
  const bgInfo = s.getBackgroundImageInfo
    ? s.getBackgroundImageInfo()
    : { backgroundImage: null, option: {} };
  const bgSrc = bgInfo.backgroundImage;
  const bgImage =
    bgSrc && bgInfo.option.paintOrder !== 'over-content'
      ? cachedImage(bgSrc, () => renderer.schedule())
      : null;
  if (bgImage)
    renderer._paintSheetBackground(
      ctx,
      bgImage,
      bgInfo.option,
      0,
      0,
      right,
      bottom,
    );
  const spans = s.getSpans();
  const paintedSpans = new Map<Range, Set<string>>();
  const alreadyPainted = (span: Range, row: AxisSlot, col: AxisSlot) => {
    let panes = paintedSpans.get(span);
    if (!panes) paintedSpans.set(span, (panes = new Set()));
    const key = `${row.min}:${col.min}`;
    if (panes.has(key)) return true;
    panes.add(key);
    return false;
  };
  const hasRules = s.conditionalFormats._hasRules();
  const hasComments = s.comments._hasAny() || s.threadedComments._hasAny();
  const hasValidations = paintHooks(s).validationRecords.length > 0;
  // A ReportSheet in Preview/PaginatedPreview paints no cell gridlines (see src/sheet-chrome.ts).
  const chrome = sheetChrome(s);
  const showGridlines = chrome.gridlines;
  // TASK 112: on Windows display scales (dpr 1.25/1.5/1.75) a 1-CSS-px gridline at an integer
  // CSS x still lands on a fractional DEVICE x (e.g. 88*1.5) and canvas antialiases it over two
  // lighter device pixels — the trial snaps its gridlines to whole device pixels instead. Place
  // the fill on the device grid: round the boundary in device space and keep the `- 1` inside the
  // cell that CSS parity probes measured at dpr 1 (at dpr 1 this is exactly the old formula).
  const gridInv = 1 / (renderer.dpr || 1);
  // Focus Cell: tint the active row/column (Excel-like crosshair highlight).
  // The defaults type does not declare the optional opacity field accepted on live options.
  const focus = renderer.workbook.options.focusCell as
    { enabled?: boolean; color?: string; opacity?: number } | undefined;
  const focusActive = !!focus?.enabled;
  const focusRow = s.getActiveRowIndex(),
    focusCol = s.getActiveColumnIndex();
  const focusAlpha = Math.max(0, Math.min(1, focus?.opacity ?? 0.225));
  const focusFill = focusActive
    ? withAlpha(String(focus?.color ?? '#00b050'), focusAlpha)
    : '';
  renderer.metrics.paintedCells = 0;
  paintBackgrounds(
    renderer,
    ctx,
    s,
    spans,
    alreadyPainted,
    showGridlines,
    gridInv,
    focusRow,
    focusCol,
    focusFill,
  );
  paintedSpans.clear();
  if (s.isPrintLineVisible()) renderer._paintPrintLines(ctx, s, right, bottom);
  paintContents(
    renderer,
    ctx,
    s,
    spans,
    alreadyPainted,
    hasRules,
    hasComments,
    hasValidations,
  );
  const bgOver = bgSrc ? cachedImage(bgSrc, () => renderer.schedule()) : null;
  if (bgOver && bgInfo.option.paintOrder === 'over-content')
    renderer._paintSheetBackground(
      ctx,
      bgOver,
      bgInfo.option,
      0,
      0,
      right,
      bottom,
    );
  renderer.drawHeaders(ctx);
  if ('_isGanttSheet' in s) paintHooks(s)._paintChart(renderer, ctx);
  if (s.tables.all().length || s.rowFilter()) renderer.drawFilterButtons(ctx);
  renderer.drawFreezeLines(ctx);
  ctx.restore();
  drawValidationTip(renderer);
  renderer.drawSelection();
  renderer.drawTabs();
  renderer.drawCameraOutlines();
  renderer.drawTableHandles();
  renderer.drawResizeGuide();
  if (renderer._barcodeCells.length) {
    renderer.paintBarcodes(ctx);
    renderer._barcodeCells.length = 0;
  }
  const objects = [
    ...s.floatingObjects.all(),
    ...s.pictures.all(),
    ...s.shapes.all(),
    ...s.charts.all(),
    ...(s.dataCharts?.all() ?? []),
  ];
  if (objects.length || renderer.floatingLayer) {
    if (!renderer.floatingLayer)
      renderer.floatingLayer = element(
        'div',
        'sheetsmith-floating-layer',
        renderer.root,
      );
    renderer.floatingLayer.style.width = `${renderer.viewWidth}px`;
    renderer.floatingLayer.style.height = `${renderer.viewHeight}px`;
    renderer.floatingLayer.style.left = `${renderer.viewportX}px`;
    renderer.floatingLayer.style.top = `${renderer.viewportY}px`;
    // TASK 94 bug 1: the layer is a pure clip container (overflow:hidden) — any scroll offset it
    // ever got (e.g. a focus auto-scroll) would shift every floating object; keep it pinned at 0.
    if (renderer.floatingLayer.scrollTop || renderer.floatingLayer.scrollLeft) {
      renderer.floatingLayer.scrollTop = 0;
      renderer.floatingLayer.scrollLeft = 0;
    }
    renderer.floatingLayer
      .querySelectorAll<HTMLElement>('.sheetsmith-floating-object')
      .forEach((el) => (el.style.display = 'none'));
    objects.forEach((item, index) =>
      item._render(renderer, renderer.floatingLayer!, index),
    );
  }
  renderer.interaction.positionEditor();
  renderer.fullDirty = false;
  renderer.dirtyCells.length = 0;
  renderer.metrics.frames++;
  renderer.metrics.lastFrameMs = performance.now() - start;
}
