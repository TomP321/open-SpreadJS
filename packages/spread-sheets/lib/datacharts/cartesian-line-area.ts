import type { BoundPlot } from './binding.ts';
import type { CartesianFrame, HitRegion } from './paint-types.ts';
import { isStack } from './cartesian-extent.ts';
import { stackedValues } from './cartesian-stack-values.ts';
import { colorOf, withAlpha } from './paint-style.ts';
import { formatNumber } from './binding.ts';

export function paintLineArea(ctx: CanvasRenderingContext2D, bound: BoundPlot, frame: CartesianFrame, type: string, palette: string[], sink: { hits: HitRegion[] }) {
    const { plot, scale } = frame;
    const span = scale.max - scale.min || 1;
    const n = Math.max(1, bound.categories.length);
    const stacked = isStack(type);
    const pairs = stacked ? stackedValues(bound, type) : null;
    const tops: number[][] = bound.series.map((s, si) =>
        Array.from({ length: n }, (_, i) => (pairs ? pairs[si]![i * 2 + 1] : s.points[i]?.value ?? 0)));
    // Trial: line charts put points on band centres; area charts use a slightly
    // inset edge-to-edge ladder (measured on the area crops: first point ~2 px
    // right of the axis, last one ~14 px inside the right edge).
    const areaLike = /area/i.test(type);
    const leftInset = areaLike ? 2 : 0;
    const rightInset = areaLike ? 14 : 0;
    const xOf = (i: number): number => areaLike && n > 1
        ? plot.x + leftInset + (i / (n - 1)) * (plot.width - leftInset - rightInset)
        : plot.x + ((i + 0.5) / n) * plot.width;
    const yOf = (ratio: number): number => plot.y + plot.height - ((ratio - scale.min) / span) * plot.height;
    if (areaLike) {
        // Fill band polygons top-down so later series cover the previous ones.
        // Range areas paint the lower..upper band (trial rangeArea crop).
        const lowers = bound.lowerValues;
        bound.series.forEach((s, si) => {
            const color = colorOf(s, si, palette, -1);
            ctx.fillStyle = withAlpha(color, 0.55);
            ctx.beginPath();
            tops[si]!.forEach((v, i) => (i ? ctx.lineTo(xOf(i), yOf(v)) : ctx.moveTo(xOf(i), yOf(v))));
            for (let i = n - 1; i >= 0; i--) {
                let base = 0;
                if (lowers) base = lowers[i] ?? 0;
                else if (pairs) base = pairs[si]![i * 2];
                ctx.lineTo(xOf(i), yOf(base));
            }
            ctx.closePath();
            ctx.fill();
        });
    }
    bound.series.forEach((s, si) => {
        const color = colorOf(s, si, palette, -1);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        tops[si]!.forEach((v, i) => (i ? ctx.lineTo(xOf(i), yOf(v)) : ctx.moveTo(xOf(i), yOf(v))));
        ctx.stroke();
        if (!areaLike) {
            tops[si]!.forEach((v, i) => {
                const x = xOf(i), y = yOf(v);
                sink.hits.push({ x: x - 6, y: y - 6, width: 12, height: 12, title: String(bound.categories[i] ?? ''), lines: [`${s.name || ''}${s.name ? ': ' : ''}${formatNumber(v)}`], color });
            });
        }
        else if (si === 0 && bound.lowerValues) {
            // Range area strokes the lower band edge too (trial crop).
            ctx.beginPath();
            bound.lowerValues.forEach((v, i) => (i ? ctx.lineTo(xOf(i), yOf(v)) : ctx.moveTo(xOf(i), yOf(v))));
            ctx.stroke();
        }
        if (!areaLike && bound.plot.config?.symbols) {
            ctx.fillStyle = color;
            tops[si]!.forEach((v, i) => { ctx.beginPath(); ctx.arc(xOf(i), yOf(v), 2.5, 0, Math.PI * 2); ctx.fill(); });
        }
    });
}
