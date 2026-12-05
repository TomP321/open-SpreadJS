import { drawTableSheetBand } from '../tablesheet/rendering.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { horizontalTabSlots } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import { sheetTabLabelWidth } from './tab-label-width.ts';
import { drawHorizontalTabControls } from './horizontal-tab-controls.ts';

export function drawHorizontalTabs(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  top: boolean,
): void {
  // TableSheet/GanttSheet tabs paint the trial's 18px group band, not the classic strip.
  if (renderer.sheet && '_isTableSheet' in renderer.sheet) {
    drawTableSheetBand(renderer, ctx);
    return;
  }
  const width = Number.parseFloat(renderer.tabs.style.width),
    options = renderer.workbook.options;
  const dx = top ? -15 : 0;
  const bodyY = top ? 5 : 0,
    bodyHeight = top ? 23 : 25,
    accentY = top ? 3 : 23;
  // Trial separators: 22px flush with the edge beside the active tab, 20px recessed elsewhere (mirrored for Top).
  // Trial separators: 23px flush with the edge beside the active tab, 20px recessed elsewhere
  // (mirrored for Top). `many-tabs` raw scan: the separator beside the active tab runs through the
  // whole band height up to the accent bar (canvas y 0..22 inclusive).
  const sepNear = top ? [5, 23] : [0, 23],
    sepFar = top ? [4, 20] : [3, 20];
  ctx.clearRect(0, 0, width, 28);
  ctx.fillStyle = '#f6f6f6';
  ctx.fillRect(0, 0, width, 28);
  if (top) {
    ctx.fillStyle = '#ababab';
    ctx.fillRect(0, 27, width, 1);
  } else {
    // TASK 56 (`t56-strip-geometry` canvas read-back, DPR1 and DPR2): the trial paints the strip
    // edge as a full #ababab line and lays a lighter ramp over its bottom half, fading
    // #f6f6f6 -> #ababab across the strip canvas. At device scale 1 both halves share one pixel
    // row, which reads as the measured #d1d1d1 -> #ababab fade; at scale 2 the raw rows are
    // exactly [#ababab, #f6f6f6 -> #ababab] (canvas rows 0 and 1).
    ctx.fillStyle = '#ababab';
    ctx.fillRect(0, 0, width, 1);
    const edge = ctx.createLinearGradient(0, 0.5, Math.max(1, width), 0.5);
    edge.addColorStop(0, '#f6f6f6');
    edge.addColorStop(1, '#ababab');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0.5, width, 0.5);
  }
  ctx.font = 'bold 10pt "Segoe UI"';
  const totalTabWidth = renderer.workbook.sheets.reduce(
    (sum, sheet) => sum + Math.ceil(ctx.measureText(sheet.name()).width + 26),
    0,
  );
  let navigationWidth = 0;
  if (options.tabNavigationVisible) navigationWidth = top ? 99 : 114;
  const overflow = totalTabWidth > width - navigationWidth - (top ? 55 : 81);
  const list =
    options.tabNavigationVisible &&
    (options.allSheetsListVisible === 1 ||
      (options.allSheetsListVisible === 2 && overflow));
  if (list) {
    ctx.fillStyle = '#217346';
    for (let y = 9; y <= 19; y += 5) ctx.fillRect(71 + dx, y, 15, 2);
    renderer.tabHits.push({ x: 70 + dx, width: 16, index: -4 });
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const active = renderer.workbook.getActiveSheetIndex();
  const indexes: number[] = [],
    widths: number[] = [];
  for (
    let i = renderer.workbook.startSheetIndex();
    i < renderer.workbook.sheets.length;
    i++
  ) {
    const sheet = renderer.workbook.sheets[i];
    if (!sheet.visible()) continue;
    // The trial tab width follows internal integer font metrics; round(text+26) is the closest single-fit for active and inactive alike (docs/STATUS.md).
    ctx.font = '10pt "Segoe UI"';
    indexes.push(i);
    widths.push(sheetTabLabelWidth(sheet.name()));
  }
  const clipX = width - (top ? 55 : 84);
  let tabStart = 0;
  if (options.tabNavigationVisible) tabStart = list ? 114 : 99;
  const { slots, end } = horizontalTabSlots(tabStart + dx, widths, clipX);
  renderer.tabSlotRects = [];
  tabStart = 0;
  if (options.tabNavigationVisible) tabStart = list ? 114 : 99;
  for (let i = 0, x = tabStart + dx; i < indexes.length; i++) {
    renderer.tabSlotRects.push({ index: indexes[i], x, width: widths[i] + 1 });
    x += widths[i] + 1;
  }
  const fits = slots.length === widths.length && end <= clipX;
  renderer.tabStripOverflow = !fits;
  ctx.save();
  if (!fits) {
    ctx.beginPath();
    ctx.rect(0, 0, Math.max(0, clipX + 1), 28);
    ctx.clip();
  }
  for (const slot of slots) {
    const i = indexes[slot.index],
      sheet = renderer.workbook.sheets[i];
    const w = slot.width,
      bx = slot.x,
      selected = i === active;
    // TASK 133: the trial shows the label of a hovered non-active tab bold (measured on both sides).
    const hovered = !selected && renderer.hoverTab === i;
    if (selected) {
      ctx.fillStyle = 'white';
      ctx.fillRect(bx, bodyY, w, bodyHeight);
    }
    if (selected && sheet.options.sheetTabColor) {
      // The trial tints the whole active column with a faint blue gradient and rises the tab colour in below the text.
      const bg = ctx.createLinearGradient(
        0,
        top ? 25.5 : 1.5,
        0,
        top ? 15 : 12,
      );
      bg.addColorStop(0, '#fcfdfe');
      bg.addColorStop(1, '#f1f6fd');
      ctx.fillStyle = bg;
      ctx.fillRect(bx, bodyY, w, bodyHeight);
      const band = ctx.createLinearGradient(
        0,
        top ? 2.8 : 10.6,
        0,
        top ? 16.4 : 24.2,
      );
      if (top) {
        band.addColorStop(0, resolveColor(sheet.options.sheetTabColor));
        band.addColorStop(1, '#ffffff');
      } else {
        band.addColorStop(0, '#ffffff');
        band.addColorStop(1, resolveColor(sheet.options.sheetTabColor));
      }
      ctx.fillStyle = band;
      ctx.fillRect(bx, top ? 5 : 14, w - 2, 10);
    }
    if (!selected && sheet.options.sheetTabColor) {
      ctx.fillStyle = resolveColor(sheet.options.sheetTabColor);
      ctx.fillRect(bx + 1, 3, w - 4, 22);
    }
    if (selected) {
      ctx.fillStyle = '#217346';
      ctx.fillRect(bx - 1, accentY, w + 2, 2);
    }
    if (selected) ctx.fillStyle = '#217346';
    else ctx.fillStyle = sheet.options.sheetTabColor ? 'white' : '#444';
    ctx.font = `${selected || hovered ? 'bold ' : ''}10pt "Segoe UI"`;
    ctx.textAlign = 'left';
    ctx.fillText(sheet.name(), bx + 12, top ? 15 : 13);
    // TASK 110: a tab that overflows the clip is only hit-testable up to the clip edge (the trial
    // reports the right cluster there, never the hidden tab).
    const hitWidth = Math.min(w, clipX + 1 - bx);
    if (hitWidth > 0)
      renderer.tabHits.push({ x: bx, width: hitWidth, index: i });
    ctx.textAlign = 'center';
  }
  if (slots.length) {
    ctx.fillStyle = '#ababab';
    const boundary = (x: number, near: boolean) => {
      const [y, height] = near ? sepNear : sepFar;
      ctx.fillRect(x, y, 1, height);
    };
    for (let k = 0; k < slots.length; k++)
      boundary(
        slots[k].x - 1,
        active === indexes[k] || (k > 0 && active === indexes[k - 1]),
      );
    if (fits) boundary(end, active === indexes[slots.length - 1]);
  }
  ctx.restore();
  drawHorizontalTabControls(
    renderer,
    ctx,
    options,
    dx,
    fits,
    list,
    width,
    end,
    top,
  );
}
