import { canvasColor as resolveColor } from '../colors.ts';
import { isFillObject, paintFillObject } from '../fill-objects.ts';
import { Range } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import { type AxisSlot } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function paintBackgrounds(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  s: Worksheet,
  spans: Range[],
  alreadyPainted: (span: Range, row: AxisSlot, col: AxisSlot) => boolean,
  showGridlines: boolean,
  gridInv: number,
  focusRow: number,
  focusCol: number,
  focusFill: string,
): void {
  // Backgrounds and grid precede all text, allowing text to flow through empty neighbours.
  const paintBackground = (
    row: AxisSlot,
    col: AxisSlot,
    span: Range | undefined,
  ): void => {
    const r = span?.row ?? row.index,
      c = span?.col ?? col.index;
    let rect = span
      ? renderer.rangeRect(span, row, col)
      : { x: col.position, y: row.position, width: col.size, height: row.size };
    if (gridInv !== 1) {
      // TASK 112: at fractional dpr every device pixel is owned by exactly one cell — the cell
      // whose [ceil(start), ceil(end)) device range contains it. Background and gridline then
      // share whole pixels: the neighbour's background starts at the NEXT pixel and can no
      // longer wash 1/4-3/4 over the gridline pixel (the pale/broken lines at 125-175 % scale).
      const x0 = Math.ceil(rect.x / gridInv),
        x1 = Math.ceil((rect.x + rect.width) / gridInv);
      const y0 = Math.ceil(rect.y / gridInv),
        y1 = Math.ceil((rect.y + rect.height) / gridInv);
      rect = {
        x: x0 * gridInv,
        y: y0 * gridInv,
        width: (x1 - x0) * gridInv,
        height: (y1 - y0) * gridInv,
      };
    }
    renderer.clipCell(ctx, row, col, () => {
      const style = renderer.style(r, c);
      // Trial parity (TASK 111): a pattern/gradient backColor object paints its own fill;
      // a plain string keeps the fast path.
      // The dynamic Style slot is unknown; isFillObject guarantees a non-null object
      // but its legacy signature returns boolean rather than a type predicate.
      const fillObject = isFillObject(style.backColor)
        ? (style.backColor as Record<string, unknown>)
        : undefined;
      if (!fillObject)
        ctx.fillStyle = resolveColor(
          typeof style.backColor === 'string' ? style.backColor : 'white',
        );
      const hideGrid = !!style.backColor;
      // A table-sheet stripe merges sideways (the trial shows no vertical edge inside a striped
      // row) but never paints over the blue row-boundary line above it.
      const up = hideGrid && !('_isTableSheet' in s) ? 1 : 0;
      const bx = rect.x - (hideGrid ? 1 : 0),
        by = rect.y - up;
      const bw = rect.width + (hideGrid ? 1 : 0),
        bh = rect.height + (hideGrid ? 1 : 0);
      if (fillObject)
        paintFillObject(
          ctx,
          fillObject,
          bx,
          by,
          bw,
          bh,
          resolveColor,
          rect.x,
          rect.y,
        );
      else ctx.fillRect(bx, by, bw, bh);
      if (
        focusFill &&
        (row.index === focusRow || col.index === focusCol) &&
        !(row.index === focusRow && col.index === focusCol)
      ) {
        ctx.fillStyle = focusFill;
        ctx.fillRect(
          rect.x - (hideGrid ? 1 : 0),
          rect.y - (hideGrid ? 1 : 0),
          rect.width + (hideGrid ? 1 : 0),
          rect.height + (hideGrid ? 1 : 0),
        );
      }
      ctx.fillStyle = resolveColor(s.options.gridline.color);
      if (
        !hideGrid &&
        showGridlines &&
        s.options.gridline.showVerticalGridline
      ) {
        const xd = Math.round((rect.x + rect.width) * renderer.dpr) - 1;
        ctx.fillRect(xd * gridInv, rect.y, gridInv, rect.height);
      }
      if (
        !hideGrid &&
        showGridlines &&
        s.options.gridline.showHorizontalGridline
      ) {
        const yd = Math.round((rect.y + rect.height) * renderer.dpr) - 1;
        ctx.fillRect(rect.x, yd * gridInv, rect.width, gridInv);
      }
      if ('_isGanttSheet' in s) {
        // The trial Gantt grid paints plain black cell edges on every column; the row edges sit
        // on the first pixel of the row (equal to the previous row's bottom, measured y = 40+30n).
        ctx.fillStyle = '#000';
        ctx.fillRect(
          Math.round(rect.x + rect.width) - 1,
          rect.y,
          1,
          rect.height,
        );
        ctx.fillRect(rect.x, Math.round(rect.y), rect.width, 1);
      } else if ('_isTableSheet' in s) {
        // The TableSheet marker identifies a subtype with the group-column hook;
        // keep structural dispatch to support subclasses without a runtime import.
        const grouped = s as typeof s & { _groupColumnCount(): number };
        if (col.index < grouped._groupColumnCount()) {
          ctx.fillStyle = '#000';
          ctx.fillRect(
            Math.round(rect.x + rect.width) - 1,
            rect.y,
            1,
            rect.height,
          );
        } else {
          // Trial: every horizontal boundary under the header band is the blue row line
          // (measured #4f81bd at 29/59/89/119...); only the white (odd) rows also close a
          // black right edge — striped rows run borderless sideways.
          ctx.fillStyle = '#4d89ce';
          ctx.fillRect(
            rect.x,
            Math.round(rect.y + rect.height) - 1,
            rect.width,
            1,
          );
          if (row.index % 2)
            ctx.fillRect(
              Math.round(rect.x + rect.width) - 1,
              rect.y,
              1,
              rect.height,
            );
        }
      }
    });
  };
  const spanOf = (row: AxisSlot, col: AxisSlot) =>
    spans.find((span) => span.contains(row.index, col.index));
  for (const row of renderer.rows)
    for (const col of renderer.cols) {
      if (spanOf(row, col)) continue;
      paintBackground(row, col, undefined);
    }
  // Merged spans are filled after every plain cell. The trial lets a span's background take the
  // gridline pixels on its top and left edges for the whole extent it covers (measured task 56:
  // the span at rows 3-5 / column B paints gold over the A/B gridline at x=101 for all its
  // rows, while painting it cell by cell leaves the gridlines of the rows below the anchor).
  for (const row of renderer.rows)
    for (const col of renderer.cols) {
      const span = spanOf(row, col);
      if (!span || alreadyPainted(span, row, col)) continue;
      paintBackground(row, col, span);
    }
}
