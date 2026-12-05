import { canvasColor as resolveColor } from '../colors.ts';
import { verticalTabSlots } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawVerticalTabs(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
): void {
  const width = Number.parseFloat(renderer.tabs.style.width),
    height = Number.parseFloat(renderer.tabs.style.height);
  const options = renderer.workbook.options,
    right = renderer.tabPosition === 3,
    sheets = renderer.workbook.sheets;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#f6f6f6';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#ababab';
  ctx.fillRect(right ? 0 : width - 1, 0, 1, height);
  const active = renderer.workbook.getActiveSheetIndex(),
    start = renderer.workbook.startSheetIndex();
  const slots = verticalTabSlots(height);
  const visibleCount = sheets.reduce(
    (count, sheet, index) =>
      count + (index >= start && sheet.visible() ? 1 : 0),
    0,
  );
  const overflow = visibleCount > slots.length;
  renderer.tabStripOverflow = overflow;
  const center = width / 2;
  if (options.newTabVisible) {
    const cx = overflow ? center - 15 : center;
    ctx.strokeStyle = '#7f7f7f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, 14, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7f7f7f';
    ctx.fillRect(cx - 3.5, 13, 7, 2);
    ctx.fillRect(cx - 1, 10.5, 2, 7);
    renderer.tabHits.push({
      x: 7,
      width: 14,
      index: -1,
      cross: [cx - 7, cx + 7],
    });
  }
  if (
    options.allSheetsListVisible === 1 ||
    (options.allSheetsListVisible === 2 && overflow)
  ) {
    ctx.fillStyle = '#217346';
    for (let y = 9; y <= 19; y += 5) ctx.fillRect(center + 1, y, 15, 2);
    renderer.tabHits.push({
      x: 7,
      width: 14,
      index: -4,
      cross: [center, center + 16],
    });
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let drawn = 0;
  const visibleIndexes: number[] = [];
  for (let i = start; i < sheets.length; i++)
    if (sheets[i].visible()) visibleIndexes.push(i);
  renderer.tabSlotRects = visibleIndexes.map((index, k) => ({
    index,
    x: 28 + k * 22,
    width: 22,
  }));
  for (let i = start; i < sheets.length && drawn < slots.length; i++) {
    const sheet = sheets[i];
    if (!sheet.visible()) continue;
    const u = slots[drawn++].y,
      selected = i === active;
    const hovered = !selected && renderer.hoverTab === i;
    ctx.fillStyle = '#ababab';
    ctx.fillRect(6, u - 1, width - (right ? 12 : 6), 1);
    if (selected) {
      ctx.fillRect(5, u - 1, 1, 1);
      ctx.fillRect(5, u + 21, 1, 1);
    }
    if (selected) {
      ctx.fillStyle = 'white';
      ctx.fillRect(right ? 0 : 7, u, width - 7, 21);
    }
    if (selected && sheet.options.sheetTabColor) {
      const x0 = right ? width - 17 : 7,
        gradient = ctx.createLinearGradient(x0 + 10, 0, x0, 0);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, resolveColor(sheet.options.sheetTabColor));
      ctx.fillStyle = gradient;
      ctx.fillRect(x0, u + 1, 10, 19);
    }
    if (!selected && sheet.options.sheetTabColor) {
      ctx.fillStyle = resolveColor(sheet.options.sheetTabColor);
      ctx.fillRect(right ? 2 : 9, u + 2, width - 11, 17);
    }
    if (selected) {
      ctx.fillStyle = '#217346';
      ctx.fillRect(right ? width - 7 : 5, u - 1, 2, 23);
    }
    if (selected) ctx.fillStyle = '#217346';
    else ctx.fillStyle = sheet.options.sheetTabColor ? 'white' : '#444';
    ctx.font = `${selected || hovered ? 'bold ' : ''}10pt "Segoe UI"`;
    ctx.fillText(sheet.name(), 11, u + 12);
    renderer.tabHits.push({ x: u, width: 21, index: i });
  }
  if (drawn) {
    ctx.fillStyle = '#ababab';
    ctx.fillRect(6, 29 + drawn * 22 - 1, width - (right ? 12 : 6), 1);
  }
  const prevAvailable = sheets.some(
    (sheet, index) => !!sheet.visible() && index < start,
  );
  const ay = height - 17;
  ctx.fillStyle = resolveColor(prevAvailable ? '#0a6332' : '#c6c6c6');
  for (let i = 0; i < 4; i++) ctx.fillRect(26 - i, ay + i, 1 + i * 2, 1);
  ctx.fillStyle = resolveColor(overflow ? '#0a6332' : '#c6c6c6');
  for (let i = 0; i < 4; i++) ctx.fillRect(51 + i, ay + 1 + i, 7 - i * 2, 1);
  renderer.tabHits.push(
    { x: height - 29, width: 28, index: -2, cross: [13, 40] },
    { x: height - 29, width: 28, index: -3, cross: [41, 68] },
  );
}
