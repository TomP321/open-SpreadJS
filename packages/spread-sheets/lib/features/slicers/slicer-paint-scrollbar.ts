import { scrollbarThumbOffset } from './slicer-grid-layout.ts';
import type { ScrollbarRect } from './slicer-grid-layout.ts';

/** Trial scrollbar: #f0f0f0 track (1px inside the thumb rect), thumb #cdcdcd with
 *  #c3c3c3 left / #bcbcbc right / #bbbbbb top / #bebebe bottom edges, chevrons #606060. */
export function paintScrollbar(
  ctx: CanvasRenderingContext2D,
  bar: ScrollbarRect,
  first: number,
  count: number,
  capacity: number,
): void {
  ctx.save();
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(bar.x + 1, bar.y, bar.width - 1, bar.height);
  const offset = scrollbarThumbOffset(bar, first, count, capacity);
  const top = bar.y + bar.buttonHeight + offset;
  ctx.fillStyle = '#cdcdcd';
  ctx.fillRect(bar.x, top, bar.width, bar.thumbHeight);
  ctx.fillStyle = '#c3c3c3';
  ctx.fillRect(bar.x, top, 1, bar.thumbHeight);
  ctx.fillStyle = '#bcbcbc';
  ctx.fillRect(bar.x + bar.width - 1, top, 1, bar.thumbHeight);
  ctx.fillStyle = '#bbbbbb';
  ctx.fillRect(bar.x + 1, top, bar.width - 2, 1);
  ctx.fillStyle = '#bebebe';
  ctx.fillRect(bar.x + 1, top + bar.thumbHeight - 1, bar.width - 2, 1);
  ctx.strokeStyle = '#606060';
  ctx.lineWidth = 2;
  paintChevron(
    ctx,
    bar.x + Math.floor(bar.width / 2),
    bar.y + Math.floor(bar.buttonHeight / 2) + 1,
    true,
  );
  paintChevron(
    ctx,
    bar.x + Math.floor(bar.width / 2),
    bar.y + bar.height - Math.floor(bar.buttonHeight / 2) - 2,
    false,
  );
  ctx.restore();
}

function paintChevron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  up: boolean,
): void {
  // Trial scan: 2px arms, ~10px wide, ~5px tall (apex at the centre).
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, cy + (up ? 3 : -3));
  ctx.lineTo(cx, cy + (up ? -1.5 : 1.5));
  ctx.lineTo(cx + 4.5, cy + (up ? 3 : -3));
  ctx.stroke();
}
