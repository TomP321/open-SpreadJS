import type { BoundPlot } from './binding.ts';
import { colorAt } from './polar-layout.ts';

export function paintSunburst(ctx: CanvasRenderingContext2D, bound: BoundPlot, palette: string[], cx: number, cy: number, outerR: number, seriesSlices: Array<{ value: number; name: string; color: string }>): void {
    // Trial: a single disc unless several value series are bound.
    const slices = bound.series.length > 1 ? seriesSlices : [{ value: 1, name: '', color: colorAt(palette, 0) }];
    if (slices.length === 1) {
        ctx.fillStyle = slices[0]!.color;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.fill();
    } else {
        let start = -Math.PI / 2;
        const sliceTotal = slices.reduce((acc, s) => acc + s.value, 0) || 1;
        for (const slice of slices) {
            const angle = (slice.value / sliceTotal) * Math.PI * 2;
            drawArc(ctx, cx, cy, 0, outerR, start, start + angle, slice.color);
            start += angle;
        }
    }
}

function drawArc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, color: string): void {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r1, a0, a1);
    ctx.arc(cx, cy, r0, a1, a0, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
}
