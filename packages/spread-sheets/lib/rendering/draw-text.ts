import { canvasColor as resolveColor } from '../colors.ts';
import { Style } from '../primitives.ts';
import { generalFitText, recordGeneralFit } from '../general-fit.ts';
import { fontMetrics, wrappedLines, type Rect } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import { drawVerticalText, drawRotatedText } from './oriented-text.ts';
import { drawDistributedText } from './distributed-text.ts';
import { drawTextDecoration } from './text-decoration.ts';
import { paintHooks } from './paint-hooks.ts';

export function drawText(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  value: unknown,
  style: Style,
  rect: Rect,
  overflow: boolean,
): void {
  const text = renderer.text(row, col, value, style);
  if (!text) return;
  const z = renderer.zoom;
  ctx.font = renderer.font(style);
  ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
  let align: number;
  if (style.hAlign === 3 || style.hAlign === undefined) {
    if (typeof value === 'number' || value instanceof Date) align = 2;
    else align = typeof value === 'boolean' ? 1 : 0;
  } else align = Number(style.hAlign);
  const indent = Number(style.textIndent ?? 0) * 8 * z;
  const tableSheet = '_isTableSheet' in renderer.sheet!;
  // The trial Gantt grid right-aligns numbers with a wider (8px) right inset than the plain
  // table sheet's 6 (measured: '1' ink ends at x91 vs the column line at x99).
  const ganttSheet = '_isGanttSheet' in renderer.sheet!;
  const pad = tableSheet ? 6 * z : 1;
  let left = rect.x,
    right = rect.x + rect.width - 1;
  const measured = ctx.measureText(text).width;
  if (style.isVerticalText && !Number(style.textOrientation)) {
    drawVerticalText(ctx, rect, text, z, indent);
    return;
  }
  const orientation = Number(style.textOrientation ?? 0);
  if (orientation) {
    drawRotatedText(ctx, rect, text, z, orientation, measured);
    return;
  }
  if (
    overflow &&
    align !== 4 &&
    align !== 5 &&
    align !== 6 &&
    renderer.sheet!.options.allowCellOverflow &&
    !style.wordWrap &&
    !style.shrinkToFit &&
    typeof value === 'string' &&
    measured > rect.width - pad * 2
  ) {
    const axis = renderer.sheet!._columnLayout();
    if (align !== 2)
      for (
        let c = col + 1;
        c < axis.count &&
        right < renderer.viewWidth &&
        right - rect.x < measured + pad;
        c++
      ) {
        const neighbour = renderer.style(row, c);
        if (renderer.sheet!._columnLayout().getSize(c) === 0) continue;
        if (
          renderer.sheet!.getValue(row, c) != null ||
          renderer.sheet!.getFormula(row, c) ||
          neighbour.backColor ||
          renderer.sheet!.getSpan(row, c)
        )
          break;
        right += axis.getSize(c) * z;
      }
    if (align !== 0)
      for (
        let c = col - 1;
        c >= 0 &&
        left > renderer.headerWidth &&
        rect.x + rect.width - left < measured + pad;
        c--
      ) {
        const neighbour = renderer.style(row, c);
        if (renderer.sheet!._columnLayout().getSize(c) === 0) continue;
        if (
          renderer.sheet!.getValue(row, c) != null ||
          renderer.sheet!.getFormula(row, c) ||
          neighbour.backColor ||
          renderer.sheet!.getSpan(row, c)
        )
          break;
        left -= axis.getSize(c) * z;
      }
    ctx.fillStyle = resolveColor(String(style.backColor ?? 'white'));
    ctx.fillRect(left, rect.y, right - left, rect.height - 1);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, rect.y, right - left, rect.height - 1);
  ctx.clip();
  let fontSize = Number((ctx.font.match(/([\d.]+)px/) ?? [0, 14.6667 * z])[1]);
  const fitWidth = Math.max(1, rect.width - 2 * pad - indent);
  // The trial ignores `shrinkToFit` for distributed alignment (task 56 `t56-alignment` row 7:
  // the distributed text keeps its font size and its tail word is dropped).
  if (style.shrinkToFit && align !== 5 && measured > fitWidth) {
    fontSize *= fitWidth / measured;
    ctx.font = ctx.font.replace(/[\d.]+px/, `${fontSize}px`);
  }
  const metrics = fontMetrics(ctx.font),
    lineHeight = metrics.height;
  const baseline =
    style.shrinkToFit && measured > fitWidth ? fontSize : metrics.baseline;
  const width = Math.max(0, rect.width - 2 * pad - indent);
  // The trial shows a number/date whose text does not fit as a run of '#' filling the
  // available width, left-aligned (hash glyphs advance ~1px wider than their measure).
  // TASK 91: a `General` number shortens the number first (fewer decimals -> integer ->
  // scientific), and only falls back to the '#' run when nothing fits (`general-fit.ts`).
  const generalNumber =
    typeof value === 'number' &&
    Number.isFinite(value) &&
    (style.formatter == null ||
      (typeof style.formatter === 'string' &&
        /^general$/i.test(style.formatter))) &&
    !(
      renderer.sheet!.options.showFormulas &&
      renderer.sheet!.getFormula(row, col)
    );
  // The trial fits `General` texts against `width - 1 px` more than the plain clip (measured
  // on the trial at 100 %: `1.23E+12` = 57.5 px is rejected in a 60 px column, `-0.22222`
  // = 52.5 px accepted; a 3 px total inset matches every boundary of the matrix).
  const fitted =
    generalNumber && !style.wordWrap && !style.shrinkToFit
      ? generalFitText(
          value,
          text,
          Math.max(0, width - z),
          (candidate) => ctx.measureText(candidate).width,
        )
      : undefined;
  const hashes =
    (value instanceof Date || typeof value === 'number') &&
    !style.wordWrap &&
    !style.shrinkToFit &&
    measured > width &&
    width >= 8 &&
    fitted === null;
  let shown: string;
  if (hashes)
    shown = '#'.repeat(
      Math.max(1, Math.floor(width / ctx.measureText('#').width)),
    );
  else shown = generalNumber && fitted ? fitted : text;
  let shownMeasured = measured;
  if (hashes) shownMeasured = ctx.measureText(shown).width;
  else if (generalNumber && fitted && fitted !== text)
    shownMeasured = ctx.measureText(fitted).width;
  if (generalNumber)
    recordGeneralFit(`${renderer.sheet!.name()}:${row},${col}`, shown); // TASK 91 test hook (no-op unless enabled)
  const alignMode = hashes ? 0 : align;
  // TASK 123 (Windows laptops dpr 1.25/1.5, same at dpr 1/1.5 — `.probe/t123` maxline
  // bisect): the trial fits wrapped WORD LINES against `width − 2*z` more than the plain
  // text inset (threshold: a 104.25 px line needs a 111 px column, not 110 — total inset
  // 6 px, not our drawing inset 2). Glyph start x keeps the 2 px inset; only the line-fit
  // width shrinks.
  const lines = style.wordWrap
    ? wrappedLines(
        shown,
        Math.max(0, width - 2 * z),
        (t) => ctx.measureText(t).width,
      )
    : shown.split('\n');
  const blockHeight = lines.length * lineHeight;
  // The trial's Gantt grid sits its vertically-centred text one pixel lower than the plain
  // middle formula (measured: 'Design' ink spans y81-93 in the trial vs y80-92 without the nudge),
  // and summary rows four pixels above that (see GanttSheet._ganttTextNudge).
  const ganttSheetForNudge = renderer.sheet
    ? paintHooks(renderer.sheet)
    : undefined;
  const ganttRowNudge = ganttSheetForNudge?._ganttTextNudge
    ? ganttSheetForNudge._ganttTextNudge.call(renderer.sheet, row)
    : 0;
  const middleNudge =
    renderer.sheet &&
    paintHooks(renderer.sheet)._isGanttSheet &&
    style.vAlign === 1
      ? 1 + ganttRowNudge
      : 0;
  let y: number;
  if (style.vAlign === 2) y = rect.y + rect.height - blockHeight - 3;
  else if (style.vAlign === 1)
    y = rect.y + (rect.height - blockHeight - 3) / 2 + middleNudge;
  else y = rect.y;
  ctx.textBaseline = 'alphabetic';
  const drawAlign = alignMode === 4 ? 1 : alignMode; // `centerContinuous` centers in the cell (trial, task 56 `t56-alignment` rows 9-11)
  if (drawAlign === 2) ctx.textAlign = 'right';
  else ctx.textAlign = drawAlign === 1 ? 'center' : 'left';
  let x: number;
  if (drawAlign === 2) {
    let rightInset = 3;
    if (ganttSheet) rightInset = 8 * z;
    else if (tableSheet) rightInset = pad;
    x = rect.x + rect.width - rightInset - indent;
  } else if (drawAlign === 1) x = rect.x + (rect.width - 1) / 2;
  else x = rect.x + pad + indent;
  if (alignMode === 5) {
    drawDistributedText(ctx, rect, lines, pad, indent, y, baseline, lineHeight);
  } else
    for (let i = 0; i < lines.length; i++)
      ctx.fillText(lines[i], x, y + baseline + i * lineHeight);
  if (style.textDecoration) {
    drawTextDecoration(
      ctx,
      style,
      width,
      shownMeasured,
      alignMode,
      x,
      y,
      fontSize,
    );
  }
  ctx.restore();
}
