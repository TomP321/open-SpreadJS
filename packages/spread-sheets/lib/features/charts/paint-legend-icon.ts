import type { LegendEntry } from './paint-legend-entries.ts';

export function drawLegendIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  entry: LegendEntry,
  radarFilledLegend: boolean,
): void {
  ctx.fillStyle = entry.color ?? '#4472c4';
  ctx.strokeStyle = entry.color ?? '#4472c4';
  if (entry.dash) {
    // Trial: a trendline legend entry is a dashed line segment in the trendline color.
    ctx.lineWidth = 2;
    ctx.setLineDash(entry.dash);
    ctx.beginPath();
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x + 24, y + 5);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }
  switch (entry.kind) {
    case 'line': {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y + 5);
      ctx.lineTo(x + 20, y + 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 10, y + 5, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'scatter': {
      ctx.beginPath();
      ctx.arc(x + 5, y + 5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bubble': {
      ctx.beginPath();
      ctx.arc(x + 5, y + 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'radar': {
      if (radarFilledLegend) {
        ctx.fillRect(x, y, 10, 10);
        break;
      }
      // Trial: radar legends show a plain line; radar markers add a centre dot.
      // Filled radar uses the small square marker icon instead.
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y + 5);
      ctx.lineTo(x + 20, y + 5);
      ctx.stroke();
      if (entry.hasMarker) {
        ctx.beginPath();
        ctx.arc(x + 10, y + 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    default:
      ctx.fillRect(x, y, 10, 10);
  }
}
