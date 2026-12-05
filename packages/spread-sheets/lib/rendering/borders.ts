import { canvasColor as resolveColor } from '../colors.ts';
import { Range, Style, type LineBorder } from '../primitives.ts';
import {
  borderWeight,
  strongerBorder,
  type Rect,
} from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawBorders(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  style: Style,
  rect: Rect,
  span?: Range,
): void {
  const endRow = row + (span?.rowCount ?? 1),
    endCol = col + (span?.colCount ?? 1);
  // The top and left edges of a merged span take the anchor's own borders, the bottom and right
  // edges take the borders of the span's last row / last column cell: the trial paints the
  // anchor's `borderTop` across the whole width of a 4x3 span, but paints nothing at the bottom
  // edge of a 2x5 span whose anchor carries a `dashDot` bottom border (task 56 `.probe/t56`
  // scans, cross-checked against `getCell().borderBottom()` of the span's other cells).
  const bottomStyle = renderer.style(endRow - 1, col),
    rightStyle = renderer.style(row, endCol - 1);
  // Style exposes unknown-valued dynamic slots; these border slots also accept structural
  // JSON borders, so an instanceof check would discard valid plain records.
  const sides: [LineBorder | undefined, number, number, number, number][] = [
    [
      strongerBorder(
        style.borderTop as LineBorder,
        row > 0
          ? (renderer.style(row - 1, col).borderBottom as LineBorder)
          : undefined,
      ),
      rect.x - 1,
      rect.y - 1,
      rect.x + rect.width - 1,
      rect.y - 1,
    ],
    [
      strongerBorder(
        style.borderLeft as LineBorder,
        col > 0
          ? (renderer.style(row, col - 1).borderRight as LineBorder)
          : undefined,
      ),
      rect.x - 1,
      rect.y - 1,
      rect.x - 1,
      rect.y + rect.height - 1,
    ],
    [
      strongerBorder(
        bottomStyle.borderBottom as LineBorder,
        renderer.style(endRow, col).borderTop as LineBorder,
      ),
      rect.x - 1,
      rect.y + rect.height - 1,
      rect.x + rect.width - 1,
      rect.y + rect.height - 1,
    ],
    [
      strongerBorder(
        rightStyle.borderRight as LineBorder,
        renderer.style(row, endCol).borderLeft as LineBorder,
      ),
      rect.x + rect.width - 1,
      rect.y - 1,
      rect.x + rect.width - 1,
      rect.y + rect.height - 1,
    ],
  ];
  for (const [border, x1, y1, x2, y2] of sides)
    if (border && border.style) {
      // TASK 111: official gallery styles (Note, Input, ...) carry borders without a
      // color ({style:1}); the trial renders those as black.
      ctx.save();
      ctx.fillStyle = resolveColor(border.color ?? 'black');
      const z = renderer.zoom,
        horizontal = y1 === y2;
      let weight = 1;
      if (border.style !== 6) {
        if (borderWeight(border) >= 30) weight = 3;
        else if (borderWeight(border) >= 20) weight = 2;
      }
      const patterns: Record<number, number[]> = {
        3: [3, 1],
        4: [2, 2],
        7: [1, 1],
        8: [9, 3],
        9: [8, 2, 2, 2],
        10: [9, 3, 3, 3],
        11: [9, 3, 3, 3, 3, 3],
        12: [9, 3, 3, 3, 3, 3],
        13: [11, 1, 5, 1],
      };
      const pattern = patterns[border.style];
      const boundaryRow = y1 === rect.y - 1 ? row : endRow,
        boundaryCol = x1 === rect.x - 1 ? col : endCol;
      let previous: LineBorder | undefined;
      // Dynamic Style border slots may hold plain JSON records, not LineBorder instances.
      if (horizontal) {
        if (col > 0)
          previous = strongerBorder(
            renderer.style(boundaryRow - 1, col - 1).borderBottom as LineBorder,
            renderer.style(boundaryRow, col - 1).borderTop as LineBorder,
          );
      } else if (row > 0) {
        previous = strongerBorder(
          renderer.style(row - 1, boundaryCol - 1).borderRight as LineBorder,
          renderer.style(row - 1, boundaryCol).borderLeft as LineBorder,
        );
      }
      const continuation =
        previous instanceof Object &&
        previous.style === border.style &&
        previous.color === border.color;
      const startOffset =
        !horizontal && continuation && border.style !== 13 ? z : 0;
      const length =
        (horizontal ? x2 - x1 : y2 - y1) + (border.style === 13 ? 0 : z);
      const paint = (
        offset: number,
        run: number,
        delta: number,
        thickness: number,
      ) => {
        // TASK 112 (black-box, `.probe/t112` border scans at dpr 1.25/1.5/1.75): the trial's
        // border thickness does NOT follow the sheet zoom — at zoom 1 and zoom 3 the medium
        // inner border is the same device width — and every line lands on whole device pixels
        // (no AA tail, no doubled pixel). Quantize the cross size and position to the device
        // grid instead of scaling by zoom. At dpr 1 this is the old thickness-wide fill.
        const dpr = renderer.dpr || 1;
        const widthPx = Math.max(1, Math.round(thickness * dpr));
        const cross =
          (Math.round((horizontal ? y1 : x1) * dpr) -
            Math.floor(widthPx / 2) +
            Math.round(delta * dpr) +
            (horizontal ? 0 : 0)) /
          dpr;
        ctx.fillRect(
          horizontal ? x1 + offset : cross,
          horizontal ? cross : y1 + offset + startOffset,
          horizontal ? run : widthPx / dpr,
          horizontal ? widthPx / dpr : run,
        );
      };
      const line = (delta: number, thickness: number) => {
        for (let offset = 0, part = 0; offset < length - startOffset;) {
          const run = pattern ? pattern[part % pattern.length] * z : length;
          if (part % 2 === 0)
            paint(
              offset,
              Math.min(run, length - startOffset - offset),
              delta,
              thickness,
            );
          offset += run;
          part++;
        }
      };
      if (pattern) {
        ctx.fillStyle = resolveColor(String(style.backColor ?? 'white'));
        paint(0, length - startOffset, 0, weight);
        // Slanted dash-dot measures its runs without the trailing cell-edge pixel.
        // Extend the backing far enough to suppress the gridline there too; vertical
        // sides only extend their leading column, like the official raster.
        if (border.style === 13)
          paint(length - startOffset, z, 0, horizontal ? weight : 1);
        ctx.fillStyle = resolveColor(String(border.color ?? 'black'));
      }
      if (border.style === 6) {
        ctx.fillStyle = resolveColor(String(style.backColor ?? 'white'));
        paint(0, length, 0, 1);
        ctx.fillStyle = resolveColor(String(border.color ?? 'black'));
        line(-z, 1);
        line(z, 1);
      } else if (border.style === 13) {
        for (let offset = 0, part = 0; offset < length - startOffset;) {
          const run = pattern![part % pattern!.length] * z;
          if (part % 2 === 0)
            paint(
              offset,
              Math.min(run - z, length - startOffset - offset),
              0,
              1,
            );
          offset += run;
          part++;
        }
        // Slanted dash-dot has an upper row one pixel longer than the lower row.
        for (let offset = 0, part = 0; offset < length - startOffset;) {
          const run = pattern![part % pattern!.length] * z;
          if (part % 2 === 0)
            paint(offset, Math.min(run, length - startOffset - offset), -z, 1);
          offset += run;
          part++;
        }
      } else line(0, weight);
      ctx.restore();
    }
  // TASK 56 (`t56-borders-styles` diagonal scans): diagonalDown runs corner-to-corner from the
  // cell's top-left to its bottom-right, diagonalUp from bottom-left to top-right; both use the
  // same weight/dash engine as the sides (trial: thin blue solid 1px, mediumDashed red 2px).
  // Dynamic diagonal slots follow the same structural border convention as the side slots.
  const diag = style as { diagonalDown?: LineBorder; diagonalUp?: LineBorder };
  const dz = renderer.zoom;
  const diagPatterns: Record<number, number[]> = {
    3: [3, 1],
    4: [2, 2],
    8: [9, 3],
    9: [8, 2, 2, 2],
    10: [9, 3, 3, 3],
    11: [9, 3, 3, 3, 3, 3],
    12: [9, 3, 3, 3, 3, 3],
    13: [11, 1, 5, 1],
  };
  const dx1 = rect.x - 1,
    dy1 = rect.y - 1,
    dx2 = rect.x + rect.width - 1,
    dy2 = rect.y + rect.height - 1;
  // Preserve the border/coordinate tuple positions rather than widening to a union array.
  for (const [border, x1, y1, x2, y2] of [
    [diag.diagonalDown, dx1, dy1, dx2, dy2],
    [diag.diagonalUp, dx1, dy2, dx2, dy1],
  ] as const) {
    if (!border || !border.style) continue;
    let weight = 1;
    if (border.style !== 6) {
      if (borderWeight(border) >= 30) weight = 3;
      else if (borderWeight(border) >= 20) weight = 2;
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = resolveColor(String(border.color ?? 'black'));
    ctx.lineWidth = weight * dz;
    const dash = diagPatterns[border.style];
    if (dash) ctx.setLineDash(dash.map((run) => run * dz));
    ctx.stroke();
    ctx.restore();
  }
}
