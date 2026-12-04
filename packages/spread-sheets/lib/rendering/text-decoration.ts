import { Style } from '../primitives.ts';

export function drawTextDecoration(ctx: CanvasRenderingContext2D, style: Style, width: number, shownMeasured: number, alignMode: number, x: number, y: number, fontSize: number): void {
      // Trial decoration offsets, measured task 56 in a 20px row with 12pt Calibri (fontSize 16,
      // line box top `y`): the underline sits at y + fontSize + 1, the strike-through 7px above
      // it, the overline 1px below the line box top, and `doubleUnderline` straddles the
      // underline position (rows y + fontSize and y + fontSize + 2).
      const decoration = Number(style.textDecoration);
      const decorationWidth = Math.min(width, shownMeasured);
      let startX: number;
      if (alignMode === 2) startX = x - decorationWidth;
      else startX = alignMode === 1 ? x - decorationWidth / 2 : x;
      const underline = Math.round(y + fontSize + 1);
      const line = (dy: number) => ctx.fillRect(startX, underline + dy, decorationWidth, 1);
      if (decoration & 1) line(0);
      if (decoration & 8) { line(-1); line(1); }
      if (decoration & 2) line(-7);
      if (decoration & 4) line(-Math.round(fontSize));
      // `accountingUnderline` / `doubleAccountingUnderline` (16/32) paint nothing on their own:
      // the trial leaves a General cell with those flags exactly as plain text (measured task 56,
      // rows 7-8 of `t56-fonts`: no line above the cell's gridline at y=159/179).
}
