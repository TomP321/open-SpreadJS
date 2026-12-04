import type { BoundPlot } from './binding.ts';
import type { CartesianFrame } from './paint-types.ts';
import { DEFAULT_PALETTE } from './data-chart.ts';

export function paintStockMarks(ctx: CanvasRenderingContext2D, bound: BoundPlot, frame: CartesianFrame, type: string, palette: string[]) {
    const stock = bound.stock;
    if (!stock) return;
    const { plot, scale } = frame;
    const span = scale.max - scale.min || 1;
    const y = (v: number): number => plot.y + plot.height - ((v - scale.min) / span) * plot.height;
    const n = Math.max(1, bound.categories.length);
    const band = plot.width / n;
    const up = palette[0] ?? DEFAULT_PALETTE[0];
    const down = palette[1] ?? DEFAULT_PALETTE[1];
    const candle = /candlestick/i.test(type);
    // Trial (measured): the body is 71.5% of the category band (51..125 px body
    // in a 107 px band).
    const bodyWidth = Math.max(3, band * 0.715);
    ctx.lineWidth = 1;
    for (let i = 0; i < n; i++) {
        const x = plot.x + (i + 0.5) * band;
        const o = stock.open[i] ?? 0;
        const h = stock.high[i] ?? 0;
        const l = stock.low[i] ?? 0;
        const c = stock.close[i] ?? 0;
        const rising = c >= o;
        const color = rising ? up : down;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, y(h));
        ctx.lineTo(Math.round(x) + 0.5, y(l));
        ctx.stroke();
        const top = y(Math.max(o, c));
        const bottom = y(Math.min(o, c));
        const height = Math.max(1, bottom - top);
        if (candle) {
            ctx.fillStyle = color;
            ctx.strokeStyle = color;
            ctx.fillRect(x - bodyWidth / 2, top, bodyWidth, height);
        } else {
            const half = bodyWidth / 2;
            ctx.beginPath();
            ctx.moveTo(x - half, y(o)); ctx.lineTo(x, y(o));
            ctx.moveTo(x + half, y(c)); ctx.lineTo(x, y(c));
            ctx.moveTo(x, top); ctx.lineTo(x, bottom);
            ctx.stroke();
        }
    }
    void palette;
}
