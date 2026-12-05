import { canvasColor as resolveColor } from '../colors.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawHorizontalTabControls(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  options: WorkbookRenderer['workbook']['options'],
  dx: number,
  fits: boolean,
  list: boolean,
  width: number,
  end: number,
  top: boolean,
): void {
  if (options.tabNavigationVisible) {
    // Literal tuples keep the number and boolean positions distinct.
    for (const [x, reverse] of [
      [28, true],
      [57, false],
    ] as const) {
      const start = renderer.workbook.startSheetIndex();
      // TASK 161 (`.probe/t161/tabs3.mjs`, 4..10 sheets on both sides at DPR 1): the trial greys the next arrow while every tab
      // fits the strip and enables it only when tabs are cut off on the right; the previous arrow follows startSheetIndex.
      const available = reverse
        ? renderer.workbook.sheets.some(
            (sheet, index) => !!sheet.visible() && index < start,
          )
        : !fits &&
          renderer.workbook.sheets.some(
            (sheet, index) => !!sheet.visible() && index > start,
          );
      ctx.fillStyle = resolveColor(available ? '#0a6332' : '#c6c6c6');
      ctx.beginPath();
      ctx.moveTo(x + dx + (reverse ? 2 : -2), 11);
      ctx.lineTo(x + dx + (reverse ? -2 : 2), 14);
      ctx.lineTo(x + dx + (reverse ? 2 : -2), 17);
      ctx.fill();
      // TASK 110 trial hit map (bottom strip, canvas 629px): prevArrow 18..44, nextArrow 46..72.
      renderer.tabHits.push({
        x: x + dx - (reverse ? 10 : 11),
        width: 26,
        index: reverse ? -2 : -3,
      });
    }
  }
  // TASK 110 trial map: a left-cluster `prevButton` («) appears right after the list button
  // whenever startSheetIndex > 0 (86..112 with the list, 74..100 without).
  if (options.tabNavigationVisible && renderer.workbook.startSheetIndex() > 0) {
    const cx = (list ? 99 : 87) + dx;
    ctx.strokeStyle = resolveColor('#0a6332');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + 3, 10);
    ctx.lineTo(cx - 3, 14);
    ctx.lineTo(cx + 3, 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 8, 10);
    ctx.lineTo(cx + 2, 14);
    ctx.lineTo(cx + 8, 18);
    ctx.stroke();
    renderer.tabHits.push({ x: cx - 13, width: 26, index: -5 });
  }
  if (options.newTabVisible) {
    if (!fits) {
      // TASK 110 trial map: the right cluster is a `nextButton` (») at 546..572 (width-83..width-57)
      // followed by the '+' new-tab button at 574..600 (width-55..width-31); there is no '...' glyph.
      // TASK 161 (`.probe/t161/dots.mjs`, DPR 4 capture of the trial): the cut-off tab strip ends in THREE 2x2 dots (#0a6332, 4 px
      // apart, 14..16 px below the strip top), not a chevron; the hit box (nextButton) is unchanged.
      const nx = width - 70;
      ctx.fillStyle = resolveColor('#0a6332');
      for (const dotX of [width - 76, width - 72, width - 68])
        ctx.fillRect(dotX, 14, 2, 2);
      renderer.tabHits.push({ x: nx - 13, width: 26, index: -6 });
    }
    let cx: number;
    if (fits) cx = Math.min(width - 20, end + (top ? 42 : 41));
    else cx = width - (top ? 14 : 43);
    ctx.strokeStyle = '#7f7f7f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, 14, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7f7f7f';
    ctx.fillRect(cx - 3.5, 13, 7, 2);
    ctx.fillRect(cx - 1, 10.5, 2, 7);
    renderer.tabHits.push({ x: cx - 12, width: 24, index: -1 });
  }
  if (!top) {
    ctx.fillStyle = '#217346';
    for (let y = 10; y <= 20; y += 4) ctx.fillRect(width - 15, y, 2, 2);
    // TASK 110 trial map: the strip's right end (width-27..width-1) hit-tests as `{resize: true}` —
    // the tab-strip/scrollbar splitter (dragged via the .gc-hscrollbar-splitter element).
    renderer.tabHits.push({ x: width - 27, width: 26, index: -7 });
  }
}
