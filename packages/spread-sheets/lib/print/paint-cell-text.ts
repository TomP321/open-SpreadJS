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
  const lines = style.wordWrap ? wrapText(ctx, text, rect.width - inset * 2) : [text];
  const lineHeight = measureLineHeight(ctx);
  const total = lines.length * lineHeight;
  const vAlign = Number(style.vAlign ?? 2);
  // Wrapped text that does not fit the row prints TOP-anchored with the rest
  // clipped (TASK 117 probe `v2-official-inv.pdf`: `Articolo numero …` wraps
  // to three lines in a one-line row and only the first line appears, its box
  // starting at the cell's top edge; any other vAlign is ignored then).
  const ty = style.wordWrap && total > rect.height
    ? rect.y + lineHeight / 2
    : vAlign === 0 ? rect.y + inset + lineHeight / 2 : vAlign === 1 ? rect.y + rect.height / 2 - total / 2 + lineHeight / 2 : rect.y + rect.height - inset - total + lineHeight / 2;
  const tx = ctx.textAlign === 'center' ? rect.x + rect.width / 2 : ctx.textAlign === 'right' ? rect.x + rect.width - inset : rect.x + inset;
  // Clip box: the cell, extended by whatever overflow the neighbouring cells
  // allow (TASK 117 probe `v2-official-inv.pdf`: the reference prints the
  // spill and never clips it at the cell edge; a cell with a value blocks the
  // spill at its left edge), and always limited to the printable page area.
  let clipX = rect.x;
  let clipRight = rect.x + rect.width;
  if (!style.wordWrap && lines.length === 1) {
    const w = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const boxL = ctx.textAlign === 'center' ? tx - w / 2 : ctx.textAlign === 'right' ? tx - w : tx;
    const boxR = ctx.textAlign === 'center' ? tx + w / 2 : ctx.textAlign === 'right' ? tx : tx + w;
    const leftFree = !anchor || !printCellHasContent(sheet, anchor.row, anchor.col - 1);
    const rightFree = !anchor || !printCellHasContent(sheet, anchor.row, anchor.col + anchor.colCount);
    let freeL = false;
    let freeR = false;
    if (forcedSpill) { freeL = forcedSpill.left !== 0; freeR = forcedSpill.right !== 0; }
    else if (align === 'right') freeL = leftFree;
    else if (align === 'left') freeR = rightFree;
    else if (leftFree && rightFree) { freeL = true; freeR = true; }
    if (boxL < clipX && freeL) clipX = boxL - inset;
    if (boxR > clipRight && freeR) clipRight = boxR + inset;
  }
  if (pageArea) {
    clipX = Math.max(clipX, pageArea.x);
    clipRight = Math.min(clipRight, pageArea.x + pageArea.width);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(clipX, rect.y, Math.max(0, clipRight - clipX), rect.height);
  ctx.clip();
  paintVisibleLines(ctx, lines, tx, ty, lineHeight, clipX, clipRight, inset, style);
  ctx.restore();
}
