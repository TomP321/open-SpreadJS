import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import { niceScale } from './paint-scale.ts';
import { paintLegend } from './paint-legend.ts';
import { colorAt } from './polar-layout.ts';

export function paintRoseRadial(ctx: CanvasRenderingContext2D, bound: BoundPlot, area: Rect, palette: string[], style: PlotStyle, cx: number, cy: number, outerR: number, legend: string[], reserve: number, rose: boolean, radial: boolean, values: number[], colors: string[]): void {
    // Quadrant wedges (equal angles, first category top-right), radius on a
    // shared value scale. The rose fills each quadrant completely, keeps a
    // central hole, has no category text and puts the categories in a legend
    // (all measured on the rose crop); the radialStackedBar keeps 72% wedge
    // fills, labels every wedge outside and puts the tick values on the
    // 12 o'clock radius.
    const n = Math.max(1, values.length);
    const scale = niceScale(0, Math.max(...values, 1));
    const hole = rose ? outerR * 0.265 : 0;
    const fillRatio = rose ? 1 : 0.72;
    if (!rose) {
        ctx.strokeStyle = style.gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
        const step = (Math.PI * 2) / n;
        const r = hole + (values[i]! / scale.max) * (outerR - hole);
        const start = -Math.PI / 2 + i * step;
        ctx.fillStyle = radial
            ? colorAt(palette, bound.series[0]?.pointColorIndices?.[0] ?? 0)
            : colorAt(palette, bound.series[0]?.pointColorIndices?.[i] ?? i);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(start) * hole, cy + Math.sin(start) * hole);
        ctx.arc(cx, cy, r, start, start + step * fillRatio);
        if (hole > 0) ctx.arc(cx, cy, hole, start + step * fillRatio, start, true);
        ctx.closePath();
        ctx.fill();
        if (radial) {
            // Category label outside the wedge mid-angle.
            const mid = start + step * 0.36;
            ctx.fillStyle = style.labelColor;
            ctx.font = style.labelFont;
            ctx.textAlign = Math.abs(Math.cos(mid)) < 0.3 ? 'center' : Math.cos(mid) > 0 ? 'left' : 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(bound.categories[i] ?? ''), cx + Math.cos(mid) * (outerR + 14), cy + Math.sin(mid) * (outerR + 14));
        }
    }
    if (rose && legend.length) {
        // Rose legend (measured): category swatches just past the plot edge,
        // centred on the circle centre.
        paintLegend(ctx, legend, { x: area.x + area.width - reserve - 20, y: cy - outerR, width: reserve + 20, height: outerR * 2 }, colors, style);
    }
    if (radial) {
        // Radial tick labels along the 12 o'clock radius (0 at the centre).
        ctx.fillStyle = style.labelColor;
        ctx.font = style.labelFont;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (const tick of scale.ticks) ctx.fillText(String(tick), cx - 3, cy - (tick / scale.max) * outerR);
    }
}
