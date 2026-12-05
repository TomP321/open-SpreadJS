import { canvasColor as resolveColor } from '../colors.ts';
import { selectionBounds } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawSelection(renderer: WorkbookRenderer): void {
  const ctx = renderer.selectionContext,
    s = renderer.sheet!;
  ctx.clearRect(0, 0, renderer.viewWidth, renderer.viewHeight);
  if (renderer.workbook.options.hideSelection) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    Math.max(0, renderer.headerWidth - 2),
    Math.max(0, renderer.headerHeight - 2),
    renderer.viewWidth,
    renderer.viewHeight,
  );
  ctx.clip();
  const active = renderer.cellRect(
    s.getActiveRowIndex(),
    s.getActiveColumnIndex(),
  );
  for (const selection of s.getSelections()) {
    const range = selectionBounds(
      selection.normalized(s.getRowCount(), s.getColumnCount()),
      s.getSpans(),
    );
    for (const rowPane of renderer.panes(renderer.rows))
      for (const colPane of renderer.panes(renderer.cols)) {
        const r = renderer.rows.find(
          (r) =>
            r.index >= range.row &&
            r.index < range.row + range.rowCount &&
            r.min === rowPane.min,
        );
        const c = renderer.cols.find(
          (c) =>
            c.index >= range.col &&
            c.index < range.col + range.colCount &&
            c.min === colPane.min,
        );
        if (!r || !c) continue;
        const rect = renderer.rangeRect(range, r, c);
        ctx.save();
        ctx.beginPath();
        ctx.rect(
          Math.max(renderer.headerWidth - 2, colPane.min - 2),
          Math.max(renderer.headerHeight - 2, rowPane.min - 2),
          colPane.max - colPane.min + 3,
          rowPane.max - rowPane.min + 3,
        );
        ctx.clip();
        if (renderer.sheet && '_isGanttSheet' in renderer.sheet) {
          // The Gantt trial marks the active cell with a plain 1px grey rect inset in the cell
          // (no green border, no fill, no drag handle; measured x+0..1 / y+1 edges).
          ctx.strokeStyle = '#7f7f7f';
          ctx.lineWidth = 1;
          ctx.strokeRect(
            Math.round(rect.x) + 0.5,
            Math.round(rect.y) + 1.5,
            Math.round(rect.width) - 2.5,
            Math.round(rect.height) - 2.5,
          );
          ctx.restore();
          continue;
        }
        if (range.rowCount > 1 || range.colCount > 1) {
          ctx.fillStyle = resolveColor(
            String(s.options.selectionBackColor ?? 'rgba(0,0,0,0.185)'),
          );
          const inset = s.getSelections().length > 1 ? 1 : 0;
          ctx.fillRect(
            rect.x + inset,
            rect.y + inset,
            rect.width - 1 - inset * 2,
            rect.height - 1 - inset * 2,
          );
          ctx.clearRect(active.x, active.y, active.width, active.height);
        }
        if (
          s.getSelections().length === 1 &&
          '_isTableSheet' in renderer.sheet!
        ) {
          // Trial TableSheet active cell (probe .probe/t54 scans): a 1px `#6e7378` outline hugging
          // the cell edges inside the surrounding grid lines; no tint, no fill handle.
          ctx.strokeStyle = '#6e7378';
          ctx.lineWidth = 1;
          ctx.strokeRect(
            Math.round(rect.x) + 0.5,
            Math.round(rect.y) + 0.5,
            Math.round(rect.width) - 1,
            Math.round(rect.height) - 2,
          );
          ctx.restore();
          continue;
        }
        ctx.strokeStyle = resolveColor(
          s.getSelections().length > 1
            ? 'white'
            : String(s.options.selectionBorderColor ?? '#217346'),
        );
        ctx.lineWidth = s.getSelections().length > 1 ? 1 : 2;
        // TASK 123 (Windows laptops, dpr 1.25/1.5): like the gridlines and user borders (TASK 112)
        // the trial keeps the selection frame and the fill handle on whole DEVICE pixels — a
        // 2-CSS-px stroke is 2.5 device px at 125 % and antialiases into a pale double line.
        // Quantise to the device grid at fractional dpr; integer dpr keeps the old path verbatim.
        const selDpr = renderer.dpr || 1;
        if (s.getSelections().length === 1) {
          const px = Math.round(rect.x) - 1,
            py = Math.round(rect.y) - 1,
            pw = Math.round(rect.width) + 1,
            ph = Math.round(rect.height) + 1;
          if (Number.isInteger(selDpr)) ctx.strokeRect(px, py, pw, ph);
          else {
            ctx.fillStyle = ctx.strokeStyle; // the device-snapped frame is painted as four fill bands
            const inv = 1 / selDpr,
              t = Math.max(1, Math.round(2 * selDpr));
            const x0 = Math.round((px - 1) * selDpr),
              y0 = Math.round((py - 1) * selDpr);
            const x1 = Math.round((px + pw + 1) * selDpr),
              y1 = Math.round((py + ph + 1) * selDpr);
            ctx.fillRect(x0 * inv, y0 * inv, (x1 - x0) * inv, t * inv);
            ctx.fillRect(x0 * inv, (y1 - t) * inv, (x1 - x0) * inv, t * inv);
            ctx.fillRect(x0 * inv, y0 * inv, t * inv, (y1 - y0) * inv);
            ctx.fillRect((x1 - t) * inv, y0 * inv, t * inv, (y1 - y0) * inv);
          }
        }
        const inTable = !!renderer.sheet!._tableAt(
          s.getActiveRowIndex(),
          s.getActiveColumnIndex(),
        );
        if (
          !inTable &&
          s.getSelections().length === 1 &&
          renderer.workbook.options.allowUserDragFill &&
          range.rowCount < s.getRowCount() &&
          range.colCount < s.getColumnCount()
        ) {
          const fillDev = (
            x: number,
            y: number,
            w: number,
            h: number,
          ): [number, number, number, number] => {
            if (Number.isInteger(selDpr)) return [x, y, w, h];
            const inv = 1 / selDpr;
            const dx0 = Math.round(x * selDpr),
              dy0 = Math.round(y * selDpr);
            return [
              dx0 * inv,
              dy0 * inv,
              Math.max(1, Math.round((x + w) * selDpr) - dx0) * inv,
              Math.max(1, Math.round((y + h) * selDpr) - dy0) * inv,
            ];
          };
          let [fx, fy, fw, fh] = fillDev(
            rect.x + rect.width - 5,
            rect.y + rect.height - 5,
            7,
            7,
          );
          ctx.fillStyle = 'white';
          ctx.fillRect(fx, fy, fw, fh);
          [fx, fy, fw, fh] = fillDev(
            rect.x + rect.width - 3,
            rect.y + rect.height - 3,
            5,
            5,
          );
          ctx.fillStyle = resolveColor(
            String(s.options.selectionBorderColor ?? '#217346'),
          );
          ctx.fillRect(fx, fy, fw, fh);
        }
        ctx.restore();
      }
  }
  if (s.getSelections().length > 1) {
    ctx.strokeStyle = resolveColor(
      String(s.options.selectionBorderColor ?? '#217346'),
    );
    ctx.lineWidth = 1;
    ctx.strokeRect(
      active.x + 1.5,
      active.y + 1.5,
      active.width - 4,
      active.height - 4,
    );
  }
  if (
    renderer.copiedRange &&
    renderer.workbook.options.cutCopyIndicatorVisible
  ) {
    const rect = renderer.rangeRect(renderer.copiedRange);
    ctx.strokeStyle = resolveColor(
      renderer.workbook.options.cutCopyIndicatorBorderColor,
    );
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.lineDashOffset = -((performance.now() / 120) % 7);
    ctx.strokeRect(rect.x - 1, rect.y - 1, rect.width, rect.height);
  }
  ctx.restore();
}
