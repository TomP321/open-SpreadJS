import type { Worksheet } from '../worksheet.ts';
import { coordinate } from '../sheet-common.ts';
import { canvasFont } from '../primitives.ts';
import { notImplemented } from '../not-implemented.ts';

export function autoFitRow(sheet: Worksheet, row: number): void {
  coordinate(row);
  const ctx = sheet.measureContext();
  let height = 0;
  for (const [r, col] of sheet.area().cells.entries())
    if (r === row && !sheet.getSpan(row, col)) {
      const style = sheet.getActualStyle(row, col);
      ctx.font = canvasFont(style);
      const size = Number((ctx.font.match(/([\d.]+)px/) ?? [0, 14.6667])[1]);
      const text = sheet.getText(row, col),
        cap = Math.max(1, sheet.cols.getSize(col) - 4);
      // TASK 139 (trial probes: 20 words at column 62 -> 10 lines, at 80 -> 7, at 120 -> 5; a
      // 5-word line in a 8 px column -> 15 lines): word-wrapped lines are packed greedily with
      // spaces into (columnWidth - 4) px, and a word wider than the column splits per character.
      let lines = 0;
      if (style.wordWrap) {
        for (const para of text.split('\n')) {
          let cur = '';
          for (const word of para.split(' ')) {
            const pieces =
              word && ctx.measureText(word).width > cap
                ? Array.from(word)
                : [word];
            for (const piece of pieces) {
              const cand = cur ? `${cur} ${piece}` : piece;
              if (cur && ctx.measureText(cand).width > cap) {
                lines++;
                cur = piece;
              } else cur = cand;
            }
          }
          lines++;
        }
      } else lines = text.split('\n').length;
      // TASK 139 (battery `g2.autoFit_calib`, calibrated on the trial: 9pt→17, 11pt→21,
      // 20pt→35, 11pt 3 lines→57, 6 lines→111): the fitted height is
      // lines × (fontBoundingBoxAscent + fontBoundingBoxDescent) + 3 — no 20 px floor.
      const box = ctx.measureText('Agxy');
      const lineHeight =
        box.fontBoundingBoxAscent !== undefined &&
        box.fontBoundingBoxDescent !== undefined
          ? box.fontBoundingBoxAscent + box.fontBoundingBoxDescent
          : Math.ceil(size * 1.2); // jsdom fallback (no fontBoundingBox metrics)
      height = Math.max(height, lineHeight * lines + 3);
    }
  // Trial (TASK 75 r3): a fitted height equal to the current one is not recorded —
  // a row without measurable content keeps no explicit size after AutoFit Row Height.
  if (height && sheet.getRowHeight(row) !== height)
    sheet.setRowHeight(row, height);
}

export function autoFitColumn(sheet: Worksheet, col: number): void {
  coordinate(col);
  const ctx = sheet.measureContext();
  let width = 0;
  for (const [row, c] of sheet.area().cells.entries())
    if (c === col && !sheet.getSpan(row, col)) {
      const style = sheet.getActualStyle(row, col);
      ctx.font = canvasFont(style);
      // Trial (TASK 75 r4, side-by-side canvas probe): the fitted width is the measured
      // text plus 3 px (not 8), and empty text lines do not participate.
      for (const text of sheet.getText(row, col).split('\n'))
        if (text)
          width = Math.max(
            width,
            ctx.measureText(text).width + 3 + Number(style.textIndent ?? 0) * 8,
          );
    }
  // A column without measurable content keeps its current width (trial).
  if (width) sheet.setColumnWidth(col, Math.ceil(width));
}

export function measureContext(sheet: Worksheet): CanvasRenderingContext2D {
  const context =
    sheet.parent?._renderer()?.context ??
    (typeof CanvasRenderingContext2D !== 'undefined'
      ? document.createElement('canvas').getContext('2d')
      : null);
  if (!context)
    return notImplemented(
      'Worksheet.autoFit (requires browser text measurement)',
    );
  return context;
}
