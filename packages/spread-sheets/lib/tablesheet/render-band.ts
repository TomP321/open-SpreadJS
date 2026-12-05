import type { WorkbookRenderer } from '../rendering.ts';
import { separator } from './render-band-separator.ts';

/**
 * The trial's TableSheet/GanttSheet bottom band (18px), replacing the classic 28px tab strip.
 * Measured from black-box crops/pixel scans of the trial's band (probe .probe/t54/strip-crop.mjs):
 * the left 72px is a steel-blue `#92a5c7` panel carrying four 18px buttons with black triangle
 * glyphs (first `|◀` at x4..11, prev `◀` 25..29, next `▶` 42..46, last `▶|` 60..67; glyph rows
 * 487..494 => band y 5..12); the rest is a continuous `#c1c1c1`→`#fafafa` gradient ending with a
 * 2x10px black tick at stripEnd-7. Sheet tabs sit in cells of `15 + text + 15` px ("Data" text
 * measured 87..113 from cell start 72), the ACTIVE tab outlined in `#92a5c7`: a bottom border
 * plus a "/"-slanted right edge (top at cellEnd+6, bottom at cellEnd-6). A `New…` pseudo-tab
 * (dark text, regular 11pt) follows the last tab cell in a 10+text+20px cell, sharing the
 * slanted separators. The band is canvas-drawn; the trial's scrollbars around it are DOM-only
 * and fully transparent (drawn as nothing).
 */
export function drawTableSheetBand(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
): void {
  const width = Number.parseFloat(renderer.tabs.style.width);
  const h = 18;
  ctx.clearRect(0, 0, width, h);
  // Navigation panel: steel blue field with four black triangle buttons.
  ctx.fillStyle = '#92a5c7';
  ctx.fillRect(0, 0, 72, h);
  ctx.fillStyle = '#000000';
  const triLeft = (tip: number, base: number): void => {
    ctx.beginPath();
    ctx.moveTo(tip, 9);
    ctx.lineTo(base, 5);
    ctx.lineTo(base, 13);
    ctx.closePath();
    ctx.fill();
  };
  const triRight = (base: number, tip: number): void => {
    ctx.beginPath();
    ctx.moveTo(base, 5);
    ctx.lineTo(tip, 9);
    ctx.lineTo(base, 13);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillRect(4, 5, 1, 9);
  triLeft(7, 11);
  triLeft(25, 29);
  triRight(42, 46);
  triRight(60, 64);
  ctx.fillRect(67, 5, 1, 9);
  // Body: continuous gradient across the remaining band, light tail behind the tick zone.
  const grad = ctx.createLinearGradient(72, 0, Math.max(73, width - 8), 0);
  grad.addColorStop(0, '#c1c1c1');
  grad.addColorStop(1, '#fafafa');
  ctx.fillStyle = grad;
  ctx.fillRect(72, 0, Math.max(0, width - 72), h);
  ctx.fillStyle = '#fdfdfd';
  if (width > 10) ctx.fillRect(width - 5, 0, 5, h);
  ctx.fillStyle = '#000000';
  ctx.fillRect(width - 7, 4, 2, 10);
  // Sheet tabs: 15px padding each side, active tab outlined with the slanted right edge.
  const options = renderer.workbook.options;
  const active = renderer.workbook.getActiveSheetIndex();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  // Nav buttons reuse the classic prev/next hit indices (first->prev, last->next).
  renderer.tabHits.push(
    { x: 0, width: 18, index: -2 },
    { x: 18, width: 18, index: -2 },
  );
  renderer.tabHits.push(
    { x: 36, width: 18, index: -3 },
    { x: 54, width: 18, index: -3 },
  );
  ctx.font = 'bold 11pt Calibri';
  let x = 72;
  renderer.tabSlotRects = [];
  for (
    let i = renderer.workbook.startSheetIndex();
    i < renderer.workbook.sheets.length;
    i++
  ) {
    const sheet = renderer.workbook.sheets[i];
    if (!sheet.visible()) continue;
    const cellWidth = Math.round(ctx.measureText(sheet.name()).width) + 30;
    const selected = i === active;
    ctx.fillStyle = selected ? '#000000' : '#444444';
    ctx.fillText(sheet.name(), x + 15, 9);
    if (selected) {
      ctx.fillStyle = '#92a5c7';
      ctx.fillRect(x, h - 1, Math.min(cellWidth, width - x), 1);
      separator(ctx, x + cellWidth, width);
    }
    renderer.tabHits.push({ x, width: cellWidth, index: i });
    renderer.tabSlotRects.push({ index: i, x, width: cellWidth });
    x += cellWidth;
  }
  // "New…" pseudo-tab: dark regular text in a 10+text+20 cell with a slanted right edge.
  if (options.newTabVisible !== false) {
    ctx.font = '11pt Calibri';
    const label = 'New\u2026';
    const cellWidth = Math.round(ctx.measureText(label).width) + 30;
    ctx.fillStyle = '#161616';
    ctx.fillText(label, x + 10, 9);
    separator(ctx, x + cellWidth, width);
    renderer.tabHits.push({ x, width: cellWidth, index: -1 });
  }
}
