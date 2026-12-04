import { canvasColor as resolveColor, mixColor } from '../colors.ts';
import type { Worksheet } from '../worksheet.ts';
import { type Rect } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawDataBar(renderer: WorkbookRenderer, ctx: CanvasRenderingContext2D, rect: Rect, bar: NonNullable<ReturnType<Worksheet['conditionalFormats']['_visualFor']>>['bar']): void {
    if (!bar) return;
    // Trial geometry (task 56, `.probe/t56` scans of the official data bars in a 150x26 cell):
    // the bar area is inset 1px from the cell's left edge and 2px from its right edge, a bar is
    // `floor(|signed| * (cellWidth - 3))` pixels long, its rows run from cellTop+1 to
    // cellBottom-3, the zero line sits at `cellLeft + round(axis * (cellWidth - 2))` and the bar
    // grows from that axis towards its value. The gradient keeps the fill colour at the axis
    // end, reaches a 90% white tint after 90% of the bar length and stays flat until the outer
    // end; the axis line is 1px wide, dashed 1-on/1-off from the top edge, and only painted
    // when the scale reaches negative values.
    const z = renderer.zoom;
    const area = rect.width - 3 * z;
    if (area <= 0) return;
    const top = Math.round(rect.y + z);
    const bottom = Math.round(rect.y + rect.height - 3 * z);
    const height = bottom - top + 1;
    if (height <= 1) return;
    const color = bar.negative ? String(bar.negativeColor ?? bar.color) : String(bar.color);
    const borderColor = (bar.negative ? bar.negativeBorderColor : bar.borderColor) ?? color;
    const axis = Math.round(rect.x + Math.max(0, Math.min(1, bar.axis)) * (rect.width - 2 * z));
    const length = Math.floor(Math.max(0, Math.min(1, Math.abs(bar.signed))) * area);
    const growRight = (bar.signed >= 0) !== !!bar.rightToLeft;
    let left = growRight ? axis + z : axis - length;
    let right = growRight ? axis + length : axis - z;
    left = Math.max(Math.round(rect.x + z), left);
    right = Math.min(Math.round(rect.x + rect.width - 2 * z), right);
    const width = right - left + 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.width - 1, rect.height - 1);
    ctx.clip();
    if (width > 0) {
      if (bar.gradient) {
        const tinted = tint(color);
        const gradient = ctx.createLinearGradient(growRight ? left : right + 1, 0, growRight ? right + 1 : left, 0);
        gradient.addColorStop(0, resolveColor(color));
        gradient.addColorStop(0.9, tinted);
        gradient.addColorStop(1, tinted);
        ctx.fillStyle = gradient;
      } else ctx.fillStyle = resolveColor(color);
      ctx.fillRect(left, top, width, height);
      if (bar.showBorder) {
        ctx.fillStyle = resolveColor(borderColor);
        ctx.fillRect(left, top, 1, height);
        ctx.fillRect(right, top, 1, height);
        ctx.fillRect(left, top, width, 1);
        ctx.fillRect(left, bottom, width, 1);
      }
    }
    if (bar.axisVisible) {
      ctx.fillStyle = resolveColor(bar.axisColor ?? 'black');
      for (let y = top; y <= bottom; y += 2 * z) ctx.fillRect(axis, y, z, z);
    }
    ctx.restore();
}

/** The trial's data-bar gradient ends at 90% white instead of pure white. */
function tint(color: string): string {
    try {
      return mixColor(color, '#ffffff', 0.9);
    } catch {
      return resolveColor(color);
    }
}
