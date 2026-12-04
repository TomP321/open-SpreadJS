import type { BoundPlot } from './binding.ts';
import type { PlotStyle } from './paint-types.ts';
import { niceScale } from './paint-scale.ts';
import { colorAt } from './polar-layout.ts';

export function paintPolarRings(ctx: CanvasRenderingContext2D, bound: BoundPlot, palette: string[], style: PlotStyle, cx: number, cy: number, outerR: number): void {
    // polarCoordinatesBar / polarCoordinatesStackedBar: one ring per category,
    // the FIRST category innermost. Measured on the 468x308 crop: thin scale
    // circle R=121 (0.955 of the 127 px rect radius), ring centres at
    // 0.44R + i*0.15R with a 0.65*pitch stroke, round caps, arc = value / axis
    // maximum of the full circle (0 at 12 o'clock, clockwise); the category
    // labels stack right-aligned left of 12 o'clock, two pitches below their
    // ring; the max tick label (which would land on the 0 label) is skipped.
    const n = Math.max(1, bound.categories.length);
    const scale = niceScale(0, Math.max(...bound.series[0]?.points.map(p => p.value) ?? [1], 1));
    const circleR = outerR * 0.955;
    const pitch = outerR * 0.15;
    const firstCentre = outerR * 0.44;
    const ringWidth = pitch * 0.65;
    ctx.strokeStyle = style.gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, circleR, 0, Math.PI * 2);
    ctx.stroke();
    const tickCount = scale.ticks.length;
    scale.ticks.forEach((tick, ti) => {
        if (ti === 0 || ti === tickCount - 1) return;
        const a = -Math.PI / 2 + (tick / scale.max) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * circleR * 0.31, cy + Math.sin(a) * circleR * 0.31);
        ctx.lineTo(cx + Math.cos(a) * circleR, cy + Math.sin(a) * circleR);
        ctx.stroke();
    });
    for (let i = 0; i < n; i++) {
        const v = Math.abs(bound.series.reduce((acc, s) => acc + (s.points[i]?.value ?? 0), 0));
        const r = firstCentre + pitch * i;
        const angle = (v / scale.max) * Math.PI * 2;
        ctx.strokeStyle = colorAt(palette, bound.series[0]?.pointColorIndices?.[i] ?? 0);
        ctx.lineWidth = Math.max(4, ringWidth);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + angle);
        ctx.stroke();
        // Category label right-aligned left of 12 o'clock, 2 pitches under the ring.
        ctx.fillStyle = style.labelColor;
        ctx.font = style.labelFont;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(bound.categories[i] ?? ''), cx - 4, cy - (r - 2 * pitch));
    }
    ctx.lineCap = 'butt';
    ctx.lineWidth = 1;
    paintRadialTicks(ctx, cx, cy, circleR, scale.ticks.slice(0, -1), style, false);
}

/** Tick labels around the polar circle: values mapped to angles (0 at top). */
function paintRadialTicks(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, ticks: number[], style: PlotStyle, innerLabels: boolean): void {
    const max = ticks[ticks.length - 1] || 1;
    ctx.fillStyle = style.labelColor;
    ctx.font = style.labelFont;
    for (const tick of ticks) {
        if (innerLabels) {
            // Radial labels along the 12-o'clock radius (radialStackedBar).
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(tick), cx - 4, cy - (tick / max) * radius);
        }
        else {
            const a = -Math.PI / 2 + (tick / max) * Math.PI * 2;
            const x = cx + Math.cos(a) * (radius + 18);
            const y = cy + Math.sin(a) * (radius + 18);
            ctx.textAlign = Math.abs(Math.cos(a)) < 0.3 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(tick), x, y);
            // Small tick mark on the scale circle.
            ctx.strokeStyle = style.gridColor;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
            ctx.lineTo(cx + Math.cos(a) * (radius + 4), cy + Math.sin(a) * (radius + 4));
            ctx.stroke();
        }
    }
}
