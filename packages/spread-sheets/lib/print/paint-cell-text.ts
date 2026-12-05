import type { Worksheet } from '../worksheet.ts';
import type { Style } from '../primitives.ts';
import { resolveColor } from '../colors.ts';
import { printCellHasContent, printTextAlign } from './cell-content.ts';
import type { PrintTargetContext, RectXYWH } from './target-context.ts';
import { measureLineHeight, scaleFont, wrapText } from './text-layout.ts';
import { paintVisibleLines } from './paint-visible-lines.ts';

export function drawCellText(
  ctx: PrintTargetContext,
  text: string,
  value: unknown,
  style: Style,
  rect: RectXYWH,
  sheet: Worksheet,
  scale: number,
  anchor?: { row: number; col: number; colCount: number },
  forcedSpill?: { left: number; right: number },
  pageArea?: RectXYWH,
): void {
  let font = typeof style.font === 'string' && style.font ? style.font : '';
  if (!font) {
    const fonts = sheet._themeFonts?.() ?? ['Calibri', 'Calibri'];
    font = `11pt ${style.themeFont === 'Heading' ? fonts[0] : fonts[1]}`;
  }
  ctx.font = scaleFont(font, scale);
  ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
  const align = printTextAlign(style, value);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const inset = 2 * scale;
  const lines = style.wordWrap
    ? wrapText(ctx, text, rect.width - inset * 2)
    : [text];
  const lineHeight = measureLineHeight(ctx);
  const total = lines.length * lineHeight;
  const vAlign = Number(style.vAlign ?? 2);
  // Wrapped text that does not fit the row prints TOP-anchored with the rest
  // clipped (TASK 117 probe `v2-official-inv.pdf`: `Articolo numero …` wraps
  // to three lines in a one-line row and only the first line appears, its box
  // starting at the cell's top edge; any other vAlign is ignored then).
  let textY: number;
  if (style.wordWrap && total > rect.height) textY = rect.y + lineHeight / 2;
  else {
    switch (vAlign) {
      case 0:
        textY = rect.y + inset + lineHeight / 2;
        break;
      case 1:
        textY = rect.y + rect.height / 2 - total / 2 + lineHeight / 2;
        break;
      default:
        textY = rect.y + rect.height - inset - total + lineHeight / 2;
    }
  }
  let textX: number;
  if (ctx.textAlign === 'center') textX = rect.x + rect.width / 2;
  else
    textX =
      ctx.textAlign === 'right' ? rect.x + rect.width - inset : rect.x + inset;
  // Clip box: the cell, extended by whatever overflow the neighbouring cells
  // allow (TASK 117 probe `v2-official-inv.pdf`: the reference prints the
  // spill and never clips it at the cell edge; a cell with a value blocks the
  // spill at its left edge), and always limited to the printable page area.
  let clipX = rect.x;
  let clipRight = rect.x + rect.width;
  if (!style.wordWrap && lines.length === 1) {
    const textWidth = Math.max(
      ...lines.map((line) => ctx.measureText(line).width),
    );
    let boxLeft: number;
    if (ctx.textAlign === 'center') boxLeft = textX - textWidth / 2;
    else boxLeft = ctx.textAlign === 'right' ? textX - textWidth : textX;
    let boxRight: number;
    if (ctx.textAlign === 'center') boxRight = textX + textWidth / 2;
    else boxRight = ctx.textAlign === 'right' ? textX : textX + textWidth;
    const leftFree =
      !anchor || !printCellHasContent(sheet, anchor.row, anchor.col - 1);
    const rightFree =
      !anchor ||
      !printCellHasContent(sheet, anchor.row, anchor.col + anchor.colCount);
    let spillLeft = false;
    let spillRight = false;
    if (forcedSpill) {
      spillLeft = forcedSpill.left !== 0;
      spillRight = forcedSpill.right !== 0;
    } else {
      switch (align) {
        case 'right':
          spillLeft = leftFree;
          break;
        case 'left':
          spillRight = rightFree;
          break;
        default:
          if (leftFree && rightFree) {
            spillLeft = true;
            spillRight = true;
          }
      }
    }
    if (boxLeft < clipX && spillLeft) clipX = boxLeft - inset;
    if (boxRight > clipRight && spillRight) clipRight = boxRight + inset;
  }
  if (pageArea) {
    clipX = Math.max(clipX, pageArea.x);
    clipRight = Math.min(clipRight, pageArea.x + pageArea.width);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(clipX, rect.y, Math.max(0, clipRight - clipX), rect.height);
  ctx.clip();
  paintVisibleLines(
    ctx,
    lines,
    textX,
    textY,
    lineHeight,
    clipX,
    clipRight,
    inset,
    style,
  );
  ctx.restore();
}
